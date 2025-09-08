import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
} from 'react-native';
import {
  Modal,
  Portal,
  Button,
  Chip,
  Text,
  Divider,
  IconButton,
} from 'react-native-paper';

interface FilterModalProps {
  visible: boolean;
  onDismiss: () => void;
  categories: string[];
  countries: string[];
  selectedCategories: string[];
  selectedCountries: string[];
  onCategoriesChange: (categories: string[]) => void;
  onCountriesChange: (countries: string[]) => void;
  onClearFilters: () => void;
}

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onDismiss,
  categories,
  countries,
  selectedCategories,
  selectedCountries,
  onCategoriesChange,
  onCountriesChange,
  onClearFilters,
}) => {
  const toggleCategory = (category: string) => {
    if (selectedCategories.includes(category)) {
      onCategoriesChange(selectedCategories.filter(c => c !== category));
    } else {
      onCategoriesChange([...selectedCategories, category]);
    }
  };

  const toggleCountry = (country: string) => {
    if (selectedCountries.includes(country)) {
      onCountriesChange(selectedCountries.filter(c => c !== country));
    } else {
      onCountriesChange([...selectedCountries, country]);
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modal}
      >
        <View style={styles.header}>
          <Text variant="headlineSmall">Filtres</Text>
          <IconButton icon="close" onPress={onDismiss} />
        </View>

        <ScrollView style={styles.content}>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Catégories
          </Text>
          <View style={styles.chipContainer}>
            {categories.map(category => (
              <Chip
                key={category}
                selected={selectedCategories.includes(category)}
                onPress={() => toggleCategory(category)}
                style={styles.chip}
              >
                {category}
              </Chip>
            ))}
          </View>

          <Divider style={styles.divider} />

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Pays
          </Text>
          <View style={styles.chipContainer}>
            {countries.slice(0, 20).map(country => (
              <Chip
                key={country}
                selected={selectedCountries.includes(country)}
                onPress={() => toggleCountry(country)}
                style={styles.chip}
              >
                {country}
              </Chip>
            ))}
          </View>
        </ScrollView>

        <View style={styles.actions}>
          <Button mode="outlined" onPress={onClearFilters} style={styles.button}>
            Effacer tout
          </Button>
          <Button mode="contained" onPress={onDismiss} style={styles.button}>
            Appliquer
          </Button>
        </View>
      </Modal>
    </Portal>
  );
};

const styles = StyleSheet.create({
  modal: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    marginBottom: 8,
  },
  divider: {
    marginVertical: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default FilterModal;