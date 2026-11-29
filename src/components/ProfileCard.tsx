
import { StyleSheet, Text, View } from 'react-native';
// starter but I added more props to the ProfileCard
interface ProfileCardProps {
  name: string;
  age: number;
  role: string;
  address: string;
};


export default function ProfileCard({
  name,
  age,
  role: job,
  address,
}: ProfileCardProps) {


  return (
    <View style={styles.card}>
      <Text style={styles.header}>Profile Card</Text>

      <Text style={styles.name}>Name: {name}</Text>

      <Text style={styles.info}>Age: {age}</Text>

      <Text style={styles.info}>Job: {job}</Text>

      <Text style={styles.info}>Address: {address}</Text>

    </View>
  );
}


const styles = StyleSheet.create({
  header: {
    fontSize: 34,
    color: '#000000',
    textAlign: 'center',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#fefefe',
    padding: 20,
    borderRadius: 12,
    margin: 10,
    elevation: 30,
    shadowColor: '#000000',
    width: '95%',
    height: "30%",
    // alignItems: 'flex-start',
    justifyContent: 'center',
  },

  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },

  info: {
    fontSize: 16,
    color: '#000000',
    marginTop: 8,
  },
});
