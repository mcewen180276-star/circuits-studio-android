package com.circuits.studio;
import android.content.Context;
import com.google.android.gms.cast.framework.*;
import java.util.List;
public class CastOptions implements OptionsProvider {
 public com.google.android.gms.cast.framework.CastOptions getCastOptions(Context c){String id=c.getSharedPreferences("cast",0).getString("id","CC1AD845");return new com.google.android.gms.cast.framework.CastOptions.Builder().setReceiverApplicationId(id).build();}
 public List<SessionProvider> getAdditionalSessionProviders(Context c){return null;}
}
