import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Platform,
  StatusBar,
  BackHandler,
  Dimensions,
  Alert,
} from 'react-native';
import {
  Text,
  IconButton,
  Surface,
  Snackbar,
} from 'react-native-paper';
import { RouteProp, useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import * as ScreenOrientation from 'expo-screen-orientation';

type RootStackParamList = {
  Player: { streamUrl: string; channelName: string };
};

type PlayerScreenRouteProp = RouteProp<RootStackParamList, 'Player'>;

type Props = {
  route: PlayerScreenRouteProp;
};

const PlayerScreen = ({ route }: Props) => {
  const { streamUrl, channelName } = route.params;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  const navigation = useNavigation();
  const webViewRef = useRef<WebView>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Masquer la barre de statut
    StatusBar.setHidden(true);
    
    // Gérer le bouton retour Android
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    
    // Forcer l'orientation paysage sur mobile
    if (Platform.OS !== 'web') {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    }

    return () => {
      StatusBar.setHidden(false);
      backHandler.remove();
      if (Platform.OS !== 'web') {
        ScreenOrientation.unlockAsync();
      }
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
    };
  }, []);

  const handleBackPress = () => {
    if (isFullscreen) {
      exitFullscreen();
      return true;
    }
    navigation.goBack();
    return true;
  };

  const toggleFullscreen = async () => {
    if (Platform.OS !== 'web') {
      if (isFullscreen) {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      } else {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
      }
    }
    setIsFullscreen(!isFullscreen);
  };

  const exitFullscreen = async () => {
    if (Platform.OS !== 'web') {
      await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    }
    setIsFullscreen(false);
  };

  const hideControlsAfterDelay = () => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    controlsTimeoutRef.current = setTimeout(() => {
      setControlsVisible(false);
    }, 3000) as unknown as NodeJS.Timeout;
  };

  const showControls = () => {
    setControlsVisible(true);
    hideControlsAfterDelay();
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setRetryCount(prev => prev + 1);
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setLoading(false);
    
    if (retryCount < 3) {
      // Auto-retry après 2 secondes
      setTimeout(() => {
        handleRetry();
      }, 2000);
    }
  };

  if (!streamUrl) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="white" />
        <Text style={styles.errorText}>URL de stream manquante</Text>
      </View>
    );
  }

  // HTML amélioré avec support HLS et gestion d'erreurs
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
        <script src="https://cdn.jsdelivr.net/npm/hls.js@latest"></script>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            background: black; 
            overflow: hidden;
            font-family: Arial, sans-serif;
          }
          #videoContainer {
            position: relative;
            width: 100vw;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          video { 
            width: 100%;
            height: 100%;
            object-fit: contain;
            background: black;
          }
          .error-message {
            color: white;
            text-align: center;
            padding: 20px;
            font-size: 16px;
          }
          .loading {
            color: white;
            text-align: center;
            font-size: 18px;
          }
        </style>
      </head>
      <body>
        <div id="videoContainer">
          <video id="video" controls autoplay playsinline webkit-playsinline>
            <source src="${streamUrl}" type="application/x-mpegURL">
            <source src="${streamUrl}" type="video/mp4">
            <source src="${streamUrl}" type="video/webm">
          </video>
        </div>

        <script>
          const video = document.getElementById('video');
          const container = document.getElementById('videoContainer');
          
          // Support HLS avec hls.js
          if (Hls.isSupported() && '${streamUrl}'.includes('.m3u8')) {
            const hls = new Hls({
              enableWorker: true,
              lowLatencyMode: true,
              backBufferLength: 90
            });
            
            hls.loadSource('${streamUrl}');
            hls.attachMedia(video);
            
            hls.on(Hls.Events.MANIFEST_PARSED, function() {
              video.play().catch(e => console.log('Autoplay prevented:', e));
            });
            
            hls.on(Hls.Events.ERROR, function(event, data) {
              console.error('HLS Error:', data);
              if (data.fatal) {
                switch(data.type) {
                  case Hls.ErrorTypes.NETWORK_ERROR:
                    hls.startLoad();
                    break;
                  case Hls.ErrorTypes.MEDIA_ERROR:
                    hls.recoverMediaError();
                    break;
                  default:
                    container.innerHTML = '<div class="error-message">Erreur de lecture du stream</div>';
                    break;
                }
              }
            });
          } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
            // Support natif HLS sur Safari/iOS
            video.src = '${streamUrl}';
            video.play().catch(e => console.log('Autoplay prevented:', e));
          }
          
          // Gestion des erreurs vidéo
          video.addEventListener('error', function(e) {
            console.error('Video Error:', e);
            container.innerHTML = '<div class="error-message">Impossible de lire cette chaîne<br>Vérifiez votre connexion internet</div>';
          });
          
          video.addEventListener('loadstart', function() {
            console.log('Video loading started');
          });
          
          video.addEventListener('canplay', function() {
            console.log('Video can start playing');
          });
          
          // Empêcher le zoom
          document.addEventListener('touchmove', function(e) {
            if (e.scale !== 1) { e.preventDefault(); }
          }, { passive: false });
          
          // Gestion du double tap pour plein écran
          let lastTap = 0;
          video.addEventListener('touchend', function(e) {
            const currentTime = new Date().getTime();
            const tapLength = currentTime - lastTap;
            if (tapLength < 500 && tapLength > 0) {
              if (video.requestFullscreen) {
                video.requestFullscreen();
              } else if (video.webkitRequestFullscreen) {
                video.webkitRequestFullscreen();
              }
            }
            lastTap = currentTime;
          });
        </script>
      </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        style={styles.video}
        onLoadStart={() => {
          setLoading(true);
          setError(null);
        }}
        onLoadEnd={() => setLoading(false)}
        onError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          handleError(`Erreur de chargement: ${nativeEvent.description}`);
        }}
        onHttpError={(syntheticEvent) => {
          const { nativeEvent } = syntheticEvent;
          handleError(`Erreur HTTP ${nativeEvent.statusCode}`);
        }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState={false}
        scalesPageToFit={false}
        scrollEnabled={false}
        bounces={false}
        onTouchStart={showControls}
      />

      {/* Overlay de contrôles */}
      {controlsVisible && !loading && !error && (
        <Surface style={styles.controlsOverlay} elevation={0}>
          <View style={styles.topControls}>
            <IconButton
              icon="arrow-left"
              iconColor="white"
              size={24}
              onPress={() => navigation.goBack()}
            />
            <Text variant="titleMedium" style={styles.channelTitle} numberOfLines={1}>
              {channelName}
            </Text>
            <IconButton
              icon={isFullscreen ? "fullscreen-exit" : "fullscreen"}
              iconColor="white"
              size={24}
              onPress={toggleFullscreen}
            />
          </View>
        </Surface>
      )}

      {/* Indicateur de chargement */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="white" />
          <Text style={styles.loadingText}>
            {retryCount > 0 ? `Reconnexion... (${retryCount}/3)` : 'Chargement...'}
          </Text>
        </View>
      )}

      {/* Écran d'erreur */}
      {error && (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorTitle}>Erreur de lecture</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <View style={styles.errorActions}>
            <IconButton
              icon="refresh"
              iconColor="white"
              size={32}
              onPress={handleRetry}
              style={styles.retryButton}
            />
            <Text style={styles.retryText}>Réessayer</Text>
          </View>
        </View>
      )}

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        Stream en cours de chargement...
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  video: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  controlsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingTop: Platform.OS === 'ios' ? 44 : 24,
  },
  topControls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  channelTitle: {
    flex: 1,
    color: 'white',
    marginHorizontal: 16,
    fontWeight: 'bold',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  loadingText: {
    color: 'white',
    marginTop: 16,
    fontSize: 16,
  },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: 32,
  },
  errorTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  errorMessage: {
    color: '#ccc',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  errorActions: {
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  retryText: {
    color: 'white',
    fontSize: 16,
  },
  errorText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  snackbar: {
    position: 'absolute',
    bottom: 32,
    left: 16,
    right: 16,
  },
});

export default PlayerScreen;
