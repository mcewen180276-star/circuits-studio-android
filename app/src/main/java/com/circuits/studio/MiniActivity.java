package com.circuits.studio;

import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.*;
import androidx.appcompat.app.AppCompatActivity;
import androidx.mediarouter.app.MediaRouteButton;
import androidx.webkit.WebViewAssetLoader;
import com.google.android.gms.cast.framework.*;
import org.json.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

/** Runs only bundled player code. HTML supplied by the user is parsed as JSON, never executed. */
public class MiniActivity extends AppCompatActivity {
    private WebView web;
    private LinearLayout bar;
    private MediaRouteButton cast;
    private boolean configured, fullscreen;
    private static final String NS="urn:x-cast:com.circuits.studio";
    static final String CACHE_NAME="mini-class.json";
    static final int MAX_BYTES=4*1024*1024;

    static String read(InputStream input) throws IOException {
        if(input==null)throw new IOException("Unable to open file");
        try(InputStream in=input;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){if(out.size()+n>MAX_BYTES)throw new IOException("Class file is too large");out.write(buf,0,n);}
            return out.toString("UTF-8");
        }
    }
    static String extract(String html) throws Exception {
        String marker="<script type=\"application/json\" id=\"circuitMiniData\">";
        int at=html.indexOf(marker);
        if(at>=0){int start=at+marker.length(),end=html.indexOf("</script>",start);if(end<0)throw new IOException("Incomplete class file");return validate(html.substring(start,end));}
        // V1.1 used an inline miniRun(JSON) invocation: parse the argument as data only.
        marker=")().miniRun(";
        at=html.lastIndexOf(marker);
        if(at>=0){Object obj=new JSONTokener(html.substring(at+marker.length())).nextValue();if(obj instanceof JSONObject)return validate(obj.toString());}
        if(html.trim().startsWith("{"))return validate(html);
        throw new IOException("Not a Circuits Studio timed mini app. Export the class again.");
    }
    static String validate(String raw) throws Exception {
        if(raw.getBytes(StandardCharsets.UTF_8).length>MAX_BYTES)throw new IOException("Class file is too large");
        JSONObject d=new JSONObject(raw),t=d.getJSONObject("timing");
        JSONArray stations=d.getJSONArray("stations");
        if(stations.length()<1||stations.length()>40||t.optInt("rounds",0)<1||t.optInt("rounds")>30)
            throw new IOException("Invalid stations or rounds");
        if(d.optInt("groupSize",1)<1||d.optInt("groupSize",1)>4)throw new IOException("Invalid group size");
        for(String key:new String[]{"warmup","rest","cooldown","recovery"})checkSeconds(t,key,0);
        checkSeconds(d,"swapRest",0);
        for(int i=0;i<stations.length();i++){
            JSONObject st=stations.getJSONObject(i);
            checkSeconds(st,"work",1);checkSeconds(st,"rest",0);
            JSONArray ex=st.getJSONArray("exercises");
            if(ex.length()<1||ex.length()>4)throw new IOException("Invalid exercise count");
            for(int j=0;j<ex.length();j++){
                JSONObject e=ex.getJSONObject(j);
                if(e.optString("name").isEmpty())throw new IOException("Missing exercise name");
                String image=e.optString("image","");
                if(!image.startsWith("data:image/")||image.length()>100000)e.remove("image");
            }
        }
        if(d.has("groups")){
            JSONArray groups=d.getJSONArray("groups");if(groups.length()>400)throw new IOException("Too many participants");
            for(int i=0;i<groups.length();i++){JSONArray group=groups.getJSONArray(i);if(group.length()>4)throw new IOException("Invalid participant group");for(int j=0;j<group.length();j++)if(!(group.get(j) instanceof String))throw new IOException("Invalid participant name");}
        }
        return d.toString();
    }
    private static void checkSeconds(JSONObject o,String key,int min)throws Exception{
        double n=o.optDouble(key,min);if(Double.isNaN(n)||Double.isInfinite(n)||n<min||n>86400)throw new IOException("Invalid "+key+" time");
    }
    static void open(AppCompatActivity activity,String json)throws Exception{
        String valid=validate(json);
        try(FileOutputStream out=new FileOutputStream(new File(activity.getCacheDir(),CACHE_NAME))){out.write(valid.getBytes(StandardCharsets.UTF_8));}
        if(activity instanceof MainActivity)((MainActivity)activity).miniOpen=true;
        activity.startActivity(new Intent(activity,MiniActivity.class));
    }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        final String json;
        try{json=validate(read(new FileInputStream(new File(getCacheDir(),CACHE_NAME))));}
        catch(Exception e){Toast.makeText(this,e.getMessage(),Toast.LENGTH_LONG).show();finish();return;}
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);
        bar=new LinearLayout(this);
        Button back=new Button(this);back.setText("Exit");back.setOnClickListener(v->finish());bar.addView(back);
        Button mirror=new Button(this);mirror.setText("Mirror");mirror.setOnClickListener(v->{try{startActivity(new Intent("android.settings.CAST_SETTINGS"));}catch(Exception e){toast("Use your device's screen mirroring controls");}});bar.addView(mirror);
        cast=new MediaRouteButton(this);bar.addView(cast,new LinearLayout.LayoutParams(56*getResources().getDisplayMetrics().densityDpi/160,-1));
        configured=getSharedPreferences("cast",0).contains("id");
        if(configured){try{CastButtonFactory.setUpMediaRouteButton(this,cast);}catch(Exception e){configured=false;cast.setVisibility(View.GONE);}}
        else cast.setVisibility(View.GONE);
        root.addView(bar);web=new WebView(this);root.addView(web,new LinearLayout.LayoutParams(-1,0,1));setContentView(root);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setMediaPlaybackRequiresUserGesture(false);settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        final WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/",new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                Uri u=req.getUrl();String path=u.getPath();
                if("data".equals(u.getScheme())&&u.toString().startsWith("data:image/"))return null;
                if("https".equals(u.getScheme())&&"appassets.androidplatform.net".equals(u.getHost())&&("/assets/mini-player.html".equals(path)||"/assets/class-display.js".equals(path)))return loader.shouldInterceptRequest(u);
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
            @Override public void onPageFinished(WebView v,String url){if("https://appassets.androidplatform.net/assets/mini-player.html".equals(url))v.evaluateJavascript("window.loadMini("+JSONObject.quote(json)+")",null);}
        });
        web.addJavascriptInterface(new MiniBridge(),"MiniNative");
        web.loadUrl("https://appassets.androidplatform.net/assets/mini-player.html");
    }
    private void toast(String t){Toast.makeText(this,t,Toast.LENGTH_LONG).show();}
    private void send(String msg){if(!configured)return;try{CastSession s=CastContext.getSharedInstance(this).getSessionManager().getCurrentCastSession();if(s!=null&&s.isConnected())s.sendMessage(NS,msg);}catch(Exception ignored){}}
    public class MiniBridge{
        @JavascriptInterface public void send(String msg){if(msg!=null&&msg.length()<MAX_BYTES)runOnUiThread(()->MiniActivity.this.send(msg));}
        @JavascriptInterface public void cast(){runOnUiThread(()->{if(configured){if(fullscreen)toggleFullscreen();cast.performClick();}else toast("Set up Cast in Circuits Studio first, or use Mirror.");});}
        @JavascriptInterface public void fullscreen(){runOnUiThread(()->toggleFullscreen());}
    }
    private void toggleFullscreen(){fullscreen=!fullscreen;bar.setVisibility(fullscreen?View.GONE:View.VISIBLE);getWindow().getDecorView().setSystemUiVisibility(fullscreen?(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY):0);}
    @Override public void onBackPressed(){if(fullscreen)toggleFullscreen();else finish();}
    @Override protected void onDestroy(){send("{\"active\":false}");if(web!=null){web.removeJavascriptInterface("MiniNative");web.stopLoading();web.destroy();}super.onDestroy();}
}
