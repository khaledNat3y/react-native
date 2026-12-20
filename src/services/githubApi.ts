import axios from 'axios';

export async function getGithubUser() {
  const response = await axios.get('https://api.github.com/users/1');
  return response.data;
}
