
import ProfileCard from '@/components/ProfileCard';
import { StyleSheet, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>

      <ProfileCard name='Khaled Natey' age={22} role='Software Engineer | Flutter & React Native Developer' address='123 Main St' />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#222222',
  },

  subtitle: {
    fontSize: 16,
    color: '#777777',
    marginTop: 10,
  },
  heading: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#31a2f2',
    letterSpacing: 5,
  }
});


