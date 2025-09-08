# MayoTV - Application IPTV Mobile

Une application mobile moderne pour regarder des chaînes IPTV, développée avec React Native et Expo.

## 🚀 Fonctionnalités

### ✨ Interface utilisateur avancée
- **Design moderne** avec Material Design (React Native Paper)
- **Cartes de chaînes** avec logos et métadonnées
- **Mode sombre/clair** adaptatif
- **Interface responsive** pour tous les écrans

### 🔍 Recherche et filtrage
- **Recherche en temps réel** par nom de chaîne ou pays
- **Filtres avancés** par catégorie et pays
- **Système de favoris** avec persistance locale
- **Vue favoris** dédiée

### 📺 Lecteur vidéo professionnel
- **Support multi-format** (HLS, MP4, WebM)
- **Contrôles personnalisés** avec overlay
- **Mode plein écran** automatique
- **Gestion d'erreurs** avec retry automatique
- **Support HLS.js** pour les streams M3U8
- **Auto-rotation** en mode paysage

### 🔧 Fonctionnalités techniques
- **Cache intelligent** avec AsyncStorage
- **Gestion d'erreurs robuste** avec fallback
- **Performance optimisée** avec pagination
- **Retry automatique** en cas d'échec réseau
- **Support offline** avec données en cache

### 📱 Catégories supportées
- Sport
- News
- Kids
- Movies
- Music
- Documentary
- General

## 🛠️ Technologies utilisées

- **React Native** avec Expo SDK 53
- **TypeScript** pour la sécurité des types
- **React Navigation** pour la navigation
- **React Native Paper** pour l'UI Material Design
- **AsyncStorage** pour la persistance
- **WebView** pour le lecteur vidéo
- **HLS.js** pour les streams HLS
- **Axios** pour les requêtes HTTP

## 📦 Installation

### Prérequis
- Node.js 18+
- npm ou yarn
- Expo CLI
- Android Studio (pour Android)
- Xcode (pour iOS)

### Installation des dépendances
```bash
npm install
```

### Lancement en développement
```bash
# Démarrer le serveur de développement
npm start

# Lancer sur Android
npm run android

# Lancer sur iOS
npm run ios

# Lancer sur le web
npm run web
```

## 🏗️ Structure du projet

```
src/
├── components/          # Composants réutilisables
│   ├── ChannelCard.tsx  # Carte de chaîne
│   └── FilterModal.tsx  # Modal de filtres
├── screens/             # Écrans de l'application
│   ├── ChannelListScreen.tsx  # Liste des chaînes
│   └── PlayerScreen.tsx       # Lecteur vidéo
├── services/            # Services et API
│   └── api.ts          # Gestion des données IPTV
└── constants/           # Constantes et thèmes
    └── theme.ts        # Thème de l'application
```

## 🎯 Fonctionnalités avancées

### Cache et Performance
- Cache automatique des données pendant 24h
- Fallback sur cache expiré en cas d'erreur réseau
- Pagination et virtualisation des listes
- Images optimisées avec lazy loading

### Gestion d'erreurs
- Retry automatique (jusqu'à 3 tentatives)
- Messages d'erreur contextuels
- Fallback sur données en cache
- Gestion des timeouts réseau

### Favoris
- Ajout/suppression en un clic
- Persistance locale avec AsyncStorage
- Vue dédiée aux favoris
- Synchronisation en temps réel

### Lecteur vidéo
- Support HLS natif et via HLS.js
- Contrôles tactiles intuitifs
- Mode plein écran automatique
- Gestion des erreurs de stream
- Auto-retry en cas d'échec

## 🔧 Configuration

### API IPTV
L'application utilise l'API publique IPTV-org :
- Chaînes : `https://iptv-org.github.io/api/channels.json`
- Streams : `https://iptv-org.github.io/api/streams.json`

### Personnalisation
Modifiez `src/constants/theme.ts` pour personnaliser :
- Couleurs de l'application
- Espacements
- Bordures et ombres

## 📱 Compatibilité

- ✅ Android 6.0+
- ✅ iOS 11.0+
- ✅ Web (navigateurs modernes)
- ✅ Expo Go
- ✅ Development Build

## 🚀 Déploiement

### Build de production
```bash
# Android APK
expo build:android

# iOS IPA
expo build:ios

# Web
expo build:web
```

### Publication sur les stores
```bash
# Google Play Store
expo upload:android

# Apple App Store
expo upload:ios
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 🙏 Remerciements

- [IPTV-org](https://github.com/iptv-org/iptv) pour l'API des chaînes
- [Expo](https://expo.dev/) pour le framework de développement
- [React Native Paper](https://reactnativepaper.com/) pour les composants UI

## 📞 Support

Pour toute question ou problème :
- Ouvrir une issue sur GitHub
- Contacter l'équipe de développement

---

**MayoTV** - Votre application IPTV moderne et performante 📺✨