package com.herlyy.app;

import android.os.Bundle;
import android.view.Window;
import android.graphics.Color;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        Window window = getWindow();
        
        // Make the navigation bar completely transparent
        window.setNavigationBarColor(Color.TRANSPARENT);
        
        // Draw the app edge-to-edge (behind the navigation bar)
        WindowCompat.setDecorFitsSystemWindows(window, false);
        
        // Make the navigation bar icons dark so they are visible on our light pink background
        WindowInsetsControllerCompat windowInsetsController = new WindowInsetsControllerCompat(window, window.getDecorView());
        windowInsetsController.setAppearanceLightNavigationBars(true);
        
        // Remove the semi-transparent contrast line in Android 10+
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
            window.setNavigationBarContrastEnforced(false);
        }
    }
}
