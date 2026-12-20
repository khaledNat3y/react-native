import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getGithubUser } from '@/services/githubApi';

export default function HomeScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const theme = useTheme();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };

  useEffect(() => {
    getGithubUser()
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setError('Could not load user data');
        setLoading(false);
      });
  }, []);

  return (
    <ScrollView
      style={[styles.scrollView, { backgroundColor: theme.background }]}
      contentInset={insets}
      contentContainerStyle={[
        styles.contentContainer,
        { paddingTop: Spacing.six, paddingBottom: Spacing.four },
      ]}>
      <ThemedView style={styles.container}>
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="subtitle">Home</ThemedText>
          <ThemedText style={styles.centerText} themeColor="textSecondary">
            GitHub user data loaded with Axios
          </ThemedText>
        </ThemedView>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={theme.accent} />
            <ThemedText themeColor="textSecondary">Loading...</ThemedText>
          </View>
        ) : null}

        {error ? (
          <View style={styles.centerBox}>
            <ThemedText style={{ color: theme.danger }}>{error}</ThemedText>
          </View>
        ) : null}

        {user ? (
          <ThemedView style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Image source={{ uri: user.avatar_url }} style={styles.avatar} />
            <ThemedText style={styles.name}>{user.name}</ThemedText>
            <ThemedText themeColor="textSecondary">@{user.login}</ThemedText>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Company
              </ThemedText>
              <ThemedText>{user.company ? user.company : 'No company'}</ThemedText>
            </View>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Location
              </ThemedText>
              <ThemedText>{user.location ? user.location : 'No location'}</ThemedText>
            </View>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Public Repos
              </ThemedText>
              <ThemedText>{user.public_repos}</ThemedText>
            </View>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Followers
              </ThemedText>
              <ThemedText>{user.followers}</ThemedText>
            </View>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Following
              </ThemedText>
              <ThemedText>{user.following}</ThemedText>
            </View>

            <View style={styles.infoBox}>
              <ThemedText type="small" themeColor="textSecondary">
                Profile URL
              </ThemedText>
              <ThemedText>{user.html_url}</ThemedText>
            </View>
          </ThemedView>
        ) : null}
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  container: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
  },
  titleContainer: {
    gap: Spacing.two,
    alignItems: 'center',
    paddingVertical: Spacing.five,
  },
  centerText: {
    textAlign: 'center',
  },
  centerBox: {
    alignItems: 'center',
    gap: Spacing.two,
    marginTop: Spacing.four,
  },
  card: {
    borderWidth: 1,
    borderRadius: 20,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: Spacing.two,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
  },
  infoBox: {
    width: '100%',
    marginTop: Spacing.one,
  },
});
