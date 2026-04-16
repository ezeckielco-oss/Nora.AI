import "react-native-gesture-handler";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { GestureHandlerRootView } = require("react-native-gesture-handler");
const { NavigationContainer } = require("@react-navigation/native");
require("react-native-reanimated");
require("react-native-drawer-layout");
const {
  createDrawerNavigator,
  DrawerContentScrollView,
} = require("@react-navigation/drawer");
const { LinearGradient } = require("expo-linear-gradient");

const Drawer = createDrawerNavigator();
const MAX_CHAT_TITLE_LENGTH = 20;

const buildChatTitle = (text) => {
  const normalizedText = text.trim().replace(/\s+/g, " ");
  if (!normalizedText) {
    return "Nouvelle conversation";
  }

  return normalizedText.slice(0, MAX_CHAT_TITLE_LENGTH);
};

const createChat = () => ({
  id: `thread-${Date.now()}-${Math.random()}`,
  title: "Nouvelle conversation",
  messages: [],
});

function AppDrawerContent({ activeChatId, chats, navigation, onNewConversation, onSelectChat }) {
  const historyChats = chats.filter(
    (chat) => chat.id !== activeChatId && chat.messages.length > 0
  );

  return (
    <DrawerContentScrollView contentContainerStyle={styles.drawer}>
      <View style={styles.drawerHeader}>
        <Text style={styles.drawerTitle}>Nom de l'application</Text>
        <Text style={styles.drawerSubtitle}>Navigation</Text>
      </View>

      <TouchableOpacity
        style={styles.drawerPrimaryButton}
        onPress={onNewConversation}
        activeOpacity={0.85}
      >
        <Text style={styles.drawerPrimaryButtonText}>Nouvelle Conversation</Text>
      </TouchableOpacity>

      <View style={styles.drawerSection}>
        <Text style={styles.drawerSectionTitle}>Historique</Text>
        {historyChats.length === 0 ? (
          <View style={styles.drawerHistoryPlaceholder}>
            <Text style={styles.drawerHistoryText}>
              Aucune conversation enregistree pour le moment.
            </Text>
            <Text style={styles.drawerHistoryMeta}>
              Les conversations precedentes apparaitront ici.
            </Text>
          </View>
        ) : (
          historyChats.map((chat) => (
            <TouchableOpacity
              key={chat.id}
              style={styles.historyItem}
              onPress={() => {
                onSelectChat(chat.id);
                navigation.closeDrawer();
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.historyItemTitle}>{chat.title}</Text>
              <Text style={styles.historyItemMeta}>
                {chat.messages.length} message{chat.messages.length > 1 ? "s" : ""}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </View>
    </DrawerContentScrollView>
  );
}

function ChatScreen({ navigation, messages, inputText, setInputText, onSendMessage }) {
  const listRef = useRef(null);

  useEffect(() => {
    const ref = listRef.current;
    if (ref && typeof ref.scrollToEnd === "function") {
      ref.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const renderItem = ({ item }) => {
    const isAI = item.role === "ai";

    return (
      <View
        style={[
          styles.messageRow,
          isAI ? styles.messageRowLeft : styles.messageRowRight,
        ]}
      >
        <View style={[styles.bubble, isAI ? styles.bubbleAI : styles.bubbleUser]}>
          <Text style={styles.bubbleText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#000000", "#050510"]} style={styles.gradient}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.menuButton}
              onPress={() => navigation.openDrawer()}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Ouvrir le menu"
            >
              <View style={styles.menuIcon}>
                <View style={styles.menuLine} />
                <View style={styles.menuLine} />
                <View style={styles.menuLine} />
              </View>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Nom de l'application</Text>
            <View style={styles.headerDivider} />
          </View>

          <FlatList
            ref={listRef}
            data={messages}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            onContentSizeChange={() => {
              const ref = listRef.current;
              if (ref && typeof ref.scrollToEnd === "function") {
                ref.scrollToEnd({ animated: false });
              }
            }}
            contentContainerStyle={styles.chatContent}
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={10}
          />

          <View style={styles.composerOuter}>
            <View style={styles.composerFloating}>
              <TextInput
                style={styles.input}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Ecris ton message..."
                placeholderTextColor="#8E8E93"
                onSubmitEditing={onSendMessage}
                returnKeyType="send"
                blurOnSubmit={false}
              />

              <TouchableOpacity
                style={styles.sendButton}
                onPress={onSendMessage}
                activeOpacity={0.9}
                accessibilityRole="button"
                accessibilityLabel="Envoyer"
              >
                <Text style={styles.sendButtonIcon}>➤</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </LinearGradient>
    </SafeAreaView>
  );
}

export default function App() {
  const initialChat = useMemo(() => createChat(), []);
  const [chats, setChats] = useState(() => [initialChat]);
  const [activeChatId, setActiveChatId] = useState(() => initialChat.id);
  const [inputText, setInputText] = useState("");

  useEffect(() => {
    if (chats.length > 0 && !chats.some((chat) => chat.id === activeChatId)) {
      setActiveChatId(chats[0].id);
    }
  }, [activeChatId, chats]);

  const activeChat = useMemo(() => {
    return chats.find((chat) => chat.id === activeChatId) ?? chats[0];
  }, [activeChatId, chats]);

  const sendMessage = () => {
    const text = inputText.trim();
    if (!text || !activeChat) return;

    const newMessage = {
      id: `message-${Date.now()}-${Math.random()}`,
      role: "user",
      text,
    };

    setChats((prev) =>
      prev.map((chat) =>
        chat.id === activeChat.id
          ? {
              ...chat,
              title:
                chat.messages.length === 0
                  ? buildChatTitle(newMessage.text)
                  : chat.title,
              messages: [...chat.messages, newMessage],
            }
          : chat
      )
    );
    setInputText("");
  };

  const createNewConversation = () => {
    const nextChat = createChat();

    setChats((prev) => {
      const alreadyTracked = prev.some((chat) => chat.id === activeChatId);
      if (alreadyTracked) {
        return [...prev, nextChat];
      }

      if (activeChat && activeChat.messages.length > 0) {
        return [...prev, activeChat, nextChat];
      }

      return [...prev, nextChat];
    });

    setActiveChatId(nextChat.id);
    setInputText("");
  };

  const selectChat = (chatId) => {
    setActiveChatId(chatId);
    setInputText("");
  };

  if (!activeChat) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer>
        <Drawer.Navigator
          screenOptions={{
            headerShown: false,
            drawerType: "slide",
            overlayColor: "rgba(0,0,0,0.38)",
            sceneStyle: { backgroundColor: "#000000" },
            drawerStyle: styles.drawerPanel,
          }}
          drawerContent={(props) => (
            <AppDrawerContent
              {...props}
              activeChatId={activeChatId}
              chats={chats}
              onNewConversation={() => {
                createNewConversation();
                props.navigation.closeDrawer();
              }}
              onSelectChat={selectChat}
            />
          )}
        >
          <Drawer.Screen name="Chat">
            {(props) => (
              <ChatScreen
                {...props}
                messages={activeChat.messages}
                inputText={inputText}
                setInputText={setInputText}
                onSendMessage={sendMessage}
              />
            )}
          </Drawer.Screen>
        </Drawer.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#000000",
  },
  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  drawerPanel: {
    backgroundColor: "#121212",
    width: 300,
  },
  drawer: {
    flex: 1,
    backgroundColor: "#121212",
    paddingTop: 24,
    paddingHorizontal: 24,
  },
  drawerHeader: {
    paddingTop: 20,
    paddingBottom: 32,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
    marginBottom: 32,
  },
  drawerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "300",
    letterSpacing: 1.1,
  },
  drawerSubtitle: {
    color: "rgba(255,255,255,0.52)",
    fontSize: 12,
    marginTop: 8,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  drawerPrimaryButton: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 4,
  },
  drawerPrimaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  drawerSection: {
    marginTop: 36,
  },
  drawerSectionTitle: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 12,
  },
  drawerHistoryPlaceholder: {
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    backgroundColor: "rgba(255,255,255,0.03)",
    borderRadius: 18,
    padding: 16,
  },
  drawerHistoryText: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    lineHeight: 20,
  },
  drawerHistoryMeta: {
    color: "rgba(255,255,255,0.46)",
    fontSize: 12,
    marginTop: 8,
  },
  historyItem: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 12,
  },
  historyItemTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  historyItemMeta: {
    color: "rgba(255,255,255,0.46)",
    fontSize: 12,
    marginTop: 6,
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 12,
    alignItems: "center",
    position: "relative",
    justifyContent: "center",
    minHeight: 108,
  },
  menuButton: {
    position: "absolute",
    left: 20,
    top: 48,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  menuIcon: {
    width: 18,
    justifyContent: "center",
  },
  menuLine: {
    height: 1.5,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    marginVertical: 2.5,
    opacity: 0.92,
  },
  headerDivider: {
    height: 1,
    width: "100%",
    marginTop: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "300",
    letterSpacing: 1.1,
    textAlign: "center",
  },
  chatContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 110, // capsule flottante à prendre en compte
  },
  messageRow: {
    marginVertical: 6,
    flexDirection: "row",
  },
  messageRowLeft: {
    justifyContent: "flex-start",
  },
  messageRowRight: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "80%",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  bubbleAI: {
    backgroundColor: "#1C1C1E",
    borderWidth: 0.5, // reflet "miroir"
    borderColor: "rgba(220,225,255,0.42)",
    borderTopLeftRadius: 20,
    borderBottomLeftRadius: 10, // coin moins arrondi côté bas-gauche
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  bubbleUser: {
    backgroundColor: "#004080",
    borderTopLeftRadius: 12,
    borderBottomLeftRadius: 12,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
  },
  bubbleText: {
    color: "#FFFFFF",
    fontSize: 15,
    lineHeight: 20,
  },
  composerOuter: {
    paddingHorizontal: 20,
    paddingBottom: 16, // espace pour le "flottement" sous clavier
  },
  composerFloating: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(6, 6, 18, 0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 10 : 8,
    // Effet "flottant"
    shadowColor: "#000",
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  input: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 0,
    color: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    fontSize: 15,
    textAlignVertical: "center",
    minHeight: 36,
  },
  sendButton: {
    width: 40,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 999,
    marginLeft: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonIcon: {
    color: "#FFFFFF",
    fontWeight: "300",
    fontSize: 18,
    opacity: 0.95,
  },
});
