(function(){'use strict';
var C=window.Capacitor,native=false;
try{native=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform())}catch(e){}
var P={};try{P=(C&&C.Plugins)||{}}catch(e){}
function has(n){try{return native&&!!P[n]}catch(e){return false}}
window.PJ_NATIVE={isNative:native,platform:native&&C.getPlatform?C.getPlatform():'web',
plugins:{haptics:has('Haptics'),bluetooth:has('BluetoothLe'),health:has('Health'),backgroundGeolocation:has('BackgroundGeolocation')}};
})();
