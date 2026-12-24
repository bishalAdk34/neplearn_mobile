import React, { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme';

type Props = {
  photo?: string;
  size: number;
};

/** Round profile photo; falls back to a person icon when missing or unloadable. */
export default function UserAvatar({ photo, size }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [photo]);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: 'hidden',
        backgroundColor: '#E8E4DF',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {photo && !failed ? (
        <Image
          source={{ uri: photo }}
          style={{ width: size, height: size }}
          onError={() => setFailed(true)}
          accessibilityLabel="Profile photo"
        />
      ) : (
        <Ionicons name="person-outline" size={Math.round(size * 0.45)} color={colors.textSecondary} />
      )}
    </View>
  );
}
