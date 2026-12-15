import React from 'react';
import { Modal, Text, TouchableOpacity } from 'react-native';
import { ChatDrawer } from '../src/components/ChatDrawer';
import { useChatsStore } from '../src/stores/chats';

// Ships with jest-expo, without type declarations.
const { act, create } = require('react-test-renderer');

jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

const chat = (id: string, title: string) => ({ id, title, created_at: '2026-01-01', updated_at: '2026-01-01' });
const newConversation = jest.fn(() => Promise.resolve());
const switchConversation = jest.fn();
const onClose = jest.fn();
let tree: any;

const button = (label: string) =>
  tree.root
    .findAllByType(TouchableOpacity)
    .filter((b: any) => b.findAllByType(Text).some((t: any) => t.props.children === label))
    .pop();

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  useChatsStore.setState({
    conversations: [chat('a', 'First'), chat('b', 'Second')],
    currentConversationId: 'a',
    newConversation,
    switchConversation,
  });
  act(() => {
    tree = create(<ChatDrawer visible onClose={onClose} userId="u1" />);
  });
});

afterEach(() => {
  act(() => tree.unmount());
  jest.useRealTimers();
});

const settle = () => act(async () => { jest.advanceTimersByTime(1000); });

describe('ChatDrawer', () => {
  it('closes after New Chat, and a double tap creates only one chat', async () => {
    act(() => {
      button('New Chat').props.onPress();
      button('New Chat').props.onPress();
    });
    await settle();
    expect(newConversation).toHaveBeenCalledTimes(1);
    expect(newConversation).toHaveBeenCalledWith('u1');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes after picking another chat', async () => {
    act(() => button('Second').props.onPress());
    await settle();
    expect(switchConversation).toHaveBeenCalledWith('u1', 'b');
    expect(onClose).toHaveBeenCalled();
  });

  it('closes on the Android back button', async () => {
    act(() => tree.root.findByType(Modal).props.onRequestClose());
    await settle();
    expect(onClose).toHaveBeenCalled();
  });
});
