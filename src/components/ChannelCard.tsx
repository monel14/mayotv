import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  Card,
  Text,
  IconButton,
  Chip,
  Avatar,
} from 'react-native-paper';
import { CombinedChannel } from '../services/api';

interface ChannelCardProps {
  channel: CombinedChannel;
  onPress: (channel: CombinedChannel) => void;
  onFavoritePress: (channel: CombinedChannel) => void;
}

const ChannelCard: React.FC<ChannelCardProps> = ({
  channel,
  onPress,
  onFavoritePress,
}) => {
  return (
    <Card style={styles.card} mode="outlined">
      <TouchableOpacity onPress={() => onPress(channel)}>
        <View style={styles.cardContent}>
          <View style={styles.logoContainer}>
            {channel.logo ? (
              <Image
                source={{ uri: channel.logo }}
                style={styles.logo}
              />
            ) : (
              <Avatar.Text
                size={60}
                label={channel.name.substring(0, 2).toUpperCase()}
                style={styles.avatarFallback}
              />
            )}
          </View>

          <View style={styles.info}>
            <Text variant="titleMedium" numberOfLines={2} style={styles.title}>
              {channel.name}
            </Text>
            
            <View style={styles.metadata}>
              {channel.country && (
                <Chip compact style={styles.countryChip}>
                  {channel.country}
                </Chip>
              )}
              {channel.category && (
                <Chip compact style={styles.categoryChip}>
                  {channel.category}
                </Chip>
              )}
            </View>
          </View>

          <View style={styles.actions}>
            <IconButton
              icon={channel.isFavorite ? 'heart' : 'heart-outline'}
              iconColor={channel.isFavorite ? '#e91e63' : '#666'}
              size={24}
              onPress={() => onFavoritePress(channel)}
            />
            <IconButton
              icon="play-circle"
              iconColor="#2196f3"
              size={28}
              onPress={() => onPress(channel)}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    margin: 8,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  logoContainer: {
    marginRight: 12,
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  avatarFallback: {
    backgroundColor: '#2196f3',
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  metadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  countryChip: {
    backgroundColor: '#e3f2fd',
  },
  categoryChip: {
    backgroundColor: '#f3e5f5',
  },
  actions: {
    flexDirection: 'column',
    alignItems: 'center',
  },
});

export default ChannelCard;