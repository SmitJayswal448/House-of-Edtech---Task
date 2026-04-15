import React from 'react';
import { View, ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', noPadding = false, ...props }) => {
  return (
    <View
      className={`bg-surface rounded-2xl shadow-sm ${!noPadding ? 'p-4' : ''} ${className}`}
      {...props}
    >
      {children}
    </View>
  );
};
