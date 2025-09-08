import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Searchbar,
  FAB,
  Snackbar,
  SegmentedButtons,
  Text,
  IconButton,
  Banner,
} from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import {
  fetchChannels,
  CombinedChannel,
  addToFavorites,
  removeFromFavorites,
  getCategories,
  getCountries,
  ApiError,
} from '../services/api';
import ChannelCard from '../components/ChannelCard';
import FilterModal from '../components/FilterModal';

type RootStackParamList = {
  ChannelList: undefined;
  Player: { streamUrl: string; channelName: string };
};

type ChannelListNavigationProp = StackNavigationProp<RootStackParamList, 'ChannelList'>;

type ViewMode = 'all' | 'favorites';

const ChannelListScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [channels, setChannels] = useState<CombinedChannel[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('all');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  
  const navigation = useNavigation<ChannelListNavigationProp>();

  const loadChannels = async (useCache: boolean = true) => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchChannels(useCache);
      setChannels(result.channels);
      
      if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      setError({
        message: 'Erreur inattendue lors du chargement',
        code: 'UNEXPECTED_ERROR',
        retry: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChannels(false); // Force refresh sans cache
    setRefreshing(false);
  };

  useEffect(() => {
    loadChannels();
  }, []);

  // Recharger les favoris quand on revient sur l'écran
  useFocusEffect(
    useCallback(() => {
      if (channels.length > 0) {
        loadChannels(true);
      }
    }, [])
  );

  const categories = useMemo(() => getCategories(channels), [channels]);
  const countries = useMemo(() => getCountries(channels), [channels]);

  const filteredChannels = useMemo(() => {
    let filtered = channels;

    // Filtre par mode de vue
    if (viewMode === 'favorites') {
      filtered = filtered.filter(channel => channel.isFavorite);
    }

    // Filtre par recherche
    if (searchQuery) {
      filtered = filtered.filter(channel =>
        channel.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        channel.country?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filtre par catégories
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(channel =>
        selectedCategories.includes(channel.category || 'General')
      );
    }

    // Filtre par pays
    if (selectedCountries.length > 0) {
      filtered = filtered.filter(channel =>
        channel.country && selectedCountries.includes(channel.country)
      );
    }

    return filtered;
  }, [channels, searchQuery, viewMode, selectedCategories, selectedCountries]);

  const handleChannelPress = (channel: CombinedChannel) => {
    navigation.navigate('Player', {
      streamUrl: channel.streamUrl,
      channelName: channel.name,
    });
  };

  const handleFavoritePress = async (channel: CombinedChannel) => {
    try {
      if (channel.isFavorite) {
        await removeFromFavorites(channel.id);
        setSnackbarMessage(`${channel.name} retiré des favoris`);
      } else {
        await addToFavorites(channel.id);
        setSnackbarMessage(`${channel.name} ajouté aux favoris`);
      }
      
      // Mettre à jour l'état local
      setChannels(prev =>
        prev.map(c =>
          c.id === channel.id ? { ...c, isFavorite: !c.isFavorite } : c
        )
      );
      
      setSnackbarVisible(true);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de modifier les favoris');
    }
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedCountries([]);
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCategories.length > 0 || selectedCountries.length > 0;

  if (loading && channels.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Chargement des chaînes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error && (
        <Banner
          visible={true}
          actions={[
            {
              label: 'Réessayer',
              onPress: () => loadChannels(false),
            },
            {
              label: 'Fermer',
              onPress: () => setError(null),
            },
          ]}
          icon="alert-circle"
        >
          {error.message}
        </Banner>
      )}

      <View style={styles.header}>
        <Searchbar
          placeholder="Rechercher des chaînes..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        
        <View style={styles.controls}>
          <SegmentedButtons
            value={viewMode}
            onValueChange={(value) => setViewMode(value as ViewMode)}
            buttons={[
              { value: 'all', label: 'Toutes' },
              { value: 'favorites', label: 'Favoris' },
            ]}
            style={styles.segmentedButtons}
          />
          
          <IconButton
            icon={hasActiveFilters ? 'filter' : 'filter-outline'}
            iconColor={hasActiveFilters ? '#2196f3' : undefined}
            onPress={() => setFilterModalVisible(true)}
          />
        </View>
      </View>

      <View style={styles.stats}>
        <Text variant="bodySmall" style={styles.statsText}>
          {filteredChannels.length} chaîne{filteredChannels.length !== 1 ? 's' : ''}
          {hasActiveFilters && ' (filtrées)'}
        </Text>
        {hasActiveFilters && (
          <Text
            variant="bodySmall"
            style={styles.clearFilters}
            onPress={clearFilters}
          >
            Effacer les filtres
          </Text>
        )}
      </View>

      <FlatList
        data={filteredChannels}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ChannelCard
            channel={item}
            onPress={handleChannelPress}
            onFavoritePress={handleFavoritePress}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={true}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text variant="titleMedium" style={styles.emptyTitle}>
              {viewMode === 'favorites' ? 'Aucun favori' : 'Aucune chaîne trouvée'}
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtitle}>
              {viewMode === 'favorites'
                ? 'Ajoutez des chaînes à vos favoris en appuyant sur ♡'
                : 'Essayez de modifier vos critères de recherche'}
            </Text>
          </View>
        }
      />

      <FilterModal
        visible={filterModalVisible}
        onDismiss={() => setFilterModalVisible(false)}
        categories={categories}
        countries={countries}
        selectedCategories={selectedCategories}
        selectedCountries={selectedCountries}
        onCategoriesChange={setSelectedCategories}
        onCountriesChange={setSelectedCountries}
        onClearFilters={clearFilters}
      />

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
      >
        {snackbarMessage}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  header: {
    backgroundColor: 'white',
    paddingBottom: 8,
    elevation: 2,
  },
  searchbar: {
    margin: 16,
    marginBottom: 8,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  segmentedButtons: {
    flex: 1,
    marginRight: 8,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  statsText: {
    color: '#666',
  },
  clearFilters: {
    color: '#2196f3',
    textDecorationLine: 'underline',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    textAlign: 'center',
    color: '#666',
    paddingHorizontal: 32,
  },
});

export default ChannelListScreen;
