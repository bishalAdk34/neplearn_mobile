import { Redirect } from 'expo-router';

// The category skill tree was replaced by the guided course path on the home screen.
export default function SkillTree() {
  return <Redirect href="/" />;
}
