package com.circuits.studio;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.widget.Toast;
import androidx.core.content.FileProvider;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.atomic.AtomicBoolean;

/** Public GitHub release updates; never silently install or accept a different signer. */
final class UpdateManager {
    private final MainActivity activity;
    private final AtomicBoolean busy=new AtomicBoolean(false);
    private final String repo=BuildConfig.UPDATE_REPO;
    private File pendingInstall;
    private static final long MAX_APK=150L*1024*1024, DAY=24L*60*60*1000;
    UpdateManager(MainActivity a){activity=a;}
    void autoCheck(){
        if(repo.isEmpty())return;
        long last=activity.getSharedPreferences("circuit_updates",0).getLong("checked",0);
        if(System.currentTimeMillis()-last>=DAY)check(false);
    }
    private void toast(String m){Toast.makeText(activity,m,Toast.LENGTH_LONG).show();}
    private void ui(Runnable r){activity.runOnUiThread(()->{if(!activity.isFinishing()&&!activity.isDestroyed())r.run();});}
    void check(boolean manual){
        if(!repo.matches("[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+")){
            if(manual)toast("Update source not configured. Build from your GitHub repository.");return;
        }
        if(!busy.compareAndSet(false,true)){if(manual)toast("Update check in progress");return;}
        if(manual)toast("Checking for updates…");
        new Thread(()->{
            try{
                String base="https://github.com/"+repo+"/releases/latest/download/";
                JSONObject manifest=new JSONObject(readText(base+"update.json"));
                int code=manifest.getInt("versionCode");String name=manifest.getString("versionName"),hash=manifest.getString("sha256");
                if(!activity.getPackageName().equals(manifest.getString("packageName"))||!hash.matches("(?i)[0-9a-f]{64}")||!name.matches("[0-9A-Za-z._-]{1,40}")||code<1)
                    throw new IOException("Invalid update information");
                activity.getSharedPreferences("circuit_updates",0).edit().putLong("checked",System.currentTimeMillis()).apply();
                if(code<=BuildConfig.VERSION_CODE){if(manual)ui(()->toast("You're up to date ("+BuildConfig.VERSION_NAME+")"));return;}
                // Versioned URL prevents a newer release replacing the asset during download.
                String apk="https://github.com/"+repo+"/releases/download/v"+name+"/Circuits-Studio.apk";
                ui(()->new AlertDialog.Builder(activity).setTitle("Update available")
                    .setMessage("Circuits Studio "+name+" is ready. Download and install? Your saved classes stay in the app when the signing key matches.")
                    .setPositiveButton("Download", (d,w)->download(apk,hash,code)).setNegativeButton("Later",null).show());
            }catch(Exception e){if(manual)ui(()->toast("Couldn't check for updates. Ensure the repository is public and a release has been published."));}
            finally{busy.set(false);}
        },"circuit-update-check").start();
    }
    private HttpURLConnection connect(String address)throws Exception{
        URL url=new URL(address);
        for(int i=0;i<8;i++){
            if(!"https".equals(url.getProtocol()))throw new IOException("Insecure update URL");
            HttpURLConnection c=(HttpURLConnection)url.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(12000);c.setReadTimeout(25000);c.setRequestProperty("User-Agent","CircuitsStudio-Android");
            int status=c.getResponseCode();
            if(status>=300&&status<400){String redirect=c.getHeaderField("Location");c.disconnect();if(redirect==null)throw new IOException("Bad redirect");url=new URL(url,redirect);continue;}
            if(status!=200){c.disconnect();throw new IOException("HTTP "+status);}return c;
        }
        throw new IOException("Too many redirects");
    }
    private String readText(String url)throws Exception{
        HttpURLConnection c=connect(url);try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] b=new byte[4096];int n;while((n=in.read(b))!=-1){if(out.size()+n>32768)throw new IOException("Update manifest too large");out.write(b,0,n);}return out.toString("UTF-8");
        }finally{c.disconnect();}
    }
    private void download(String url,String expected,int code){
        if(!busy.compareAndSet(false,true)){toast("Another update is in progress");return;}
        toast("Downloading and verifying update…");
        new Thread(()->{
            File dir=new File(activity.getCacheDir(),"updates");dir.mkdirs();File file=new File(dir,"Circuits-Studio.apk");
            try{
                MessageDigest digest=MessageDigest.getInstance("SHA-256");HttpURLConnection c=connect(url);
                try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(file)){
                    byte[] b=new byte[32768];long total=0;int n;while((n=in.read(b))!=-1){total+=n;if(total>MAX_APK)throw new IOException("APK too large");digest.update(b,0,n);out.write(b,0,n);}
                }finally{c.disconnect();}
                StringBuilder hex=new StringBuilder();for(byte b:digest.digest())hex.append(String.format(java.util.Locale.US,"%02x",b&255));
                if(!expected.equalsIgnoreCase(hex.toString()))throw new IOException("Download checksum did not match");
                verifyPackage(file,code);
                ui(()->install(file));
            }catch(Exception e){file.delete();ui(()->new AlertDialog.Builder(activity).setTitle("Update not installed").setMessage(e.getMessage()+"\nNo saved classes have been changed.").setPositiveButton("OK",null).show());}
            finally{busy.set(false);}
        },"circuit-update-download").start();
    }
    @SuppressWarnings("deprecation") private void verifyPackage(File apk,int code)throws Exception{
        PackageManager pm=activity.getPackageManager();int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
        PackageInfo incoming=pm.getPackageArchiveInfo(apk.getAbsolutePath(),flags),installed=pm.getPackageInfo(activity.getPackageName(),flags);
        if(incoming==null||!activity.getPackageName().equals(incoming.packageName))throw new IOException("APK is not Circuits Studio");
        long version=Build.VERSION.SDK_INT>=28?incoming.getLongVersionCode():incoming.versionCode;
        if(version!=code||version<=BuildConfig.VERSION_CODE)throw new IOException("Incorrect or older APK version");
        Signature[] expected=Build.VERSION.SDK_INT>=28?installed.signingInfo.getApkContentsSigners():installed.signatures;
        Signature[] actual=Build.VERSION.SDK_INT>=28?incoming.signingInfo.getApkContentsSigners():incoming.signatures;
        if(actual==null||expected==null||actual.length==0||actual.length!=expected.length)throw new IOException("APK signing key does not match");
        for(Signature signer:actual)if(!Arrays.asList(expected).contains(signer))throw new IOException("APK signing key does not match. Use the same GitHub signing secret as your installed app.");
    }
    void resume(){if(pendingInstall!=null&&Build.VERSION.SDK_INT>=26&&activity.getPackageManager().canRequestPackageInstalls()){File f=pendingInstall;pendingInstall=null;install(f);}}
    private void install(File apk){
        try{
            if(Build.VERSION.SDK_INT>=26&&!activity.getPackageManager().canRequestPackageInstalls()){
                new AlertDialog.Builder(activity).setTitle("Allow app updates").setMessage("Android needs your permission to install updates from Circuits Studio. Enable Allow from this source, then return here.")
                    .setPositiveButton("Open settings",(d,w)->{pendingInstall=apk;try{activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+activity.getPackageName())));}catch(Exception e){pendingInstall=null;toast("Open Android settings to allow installs from Circuits Studio.");}}).setNegativeButton("Cancel",null).show();return;
            }
            Uri uri=FileProvider.getUriForFile(activity,activity.getPackageName()+".updates",apk);
            Intent i=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(i);
        }catch(Exception e){toast("Cannot open Android installer: "+e.getMessage());}
    }
}
