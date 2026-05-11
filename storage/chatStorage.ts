import AsyncStorage from "@react-native-async-storage/async-storage";
import { loadUser } from "./password";

export interface Message {
  id: string;
  sender: "user" | "admin";
  text: string;
  timestamp: string;
}

export interface ChatRoom {
  id: string;
  name: string;
  avatar: string;
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  messages: Message[];
}

const getStorageKey = async () => {
  const user = await loadUser();
  const username = user ? user.username : "guest";
  return `@udin_chats_v1_${username}`;
};

export const loadChats = async (): Promise<ChatRoom[]> => {
  try {
    const key = await getStorageKey();
    const data = await AsyncStorage.getItem(key);
    if (data) return JSON.parse(data);

    // Initial dummy chat
    const initial: ChatRoom[] = [
      {
        id: "udin_official",
        name: "Udin Shop Official",
        avatar: "https://ui-avatars.com/api/?name=Udin+Shop&background=38BDF8&color=fff",
        lastMessage: "Halo! Ada yang bisa kami bantu hari ini?",
        lastTime: "10:00",
        unreadCount: 1,
        messages: [
          {
            id: "m1",
            sender: "admin",
            text: "Halo! Ada yang bisa kami bantu hari ini?",
            timestamp: new Date().toISOString(),
          }
        ]
      }
    ];
    await saveChats(initial);
    return initial;
  } catch (e) {
    return [];
  }
};

export const saveChats = async (chats: ChatRoom[]) => {
  const key = await getStorageKey();
  await AsyncStorage.setItem(key, JSON.stringify(chats));
};

export const sendMessage = async (roomId: string, text: string) => {
  const chats = await loadChats();
  const room = chats.find(c => c.id === roomId);
  if (room) {
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      sender: "user",
      text,
      timestamp: new Date().toISOString(),
    };
    room.messages.push(newMessage);
    room.lastMessage = text;
    room.lastTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    room.unreadCount = 0;
    await saveChats(chats);

    // Simulate auto-reply
    setTimeout(async () => {
      const updatedChats = await loadChats();
      const updatedRoom = updatedChats.find(c => c.id === roomId);
      if (updatedRoom) {
        const reply: Message = {
          id: Math.random().toString(36).substr(2, 9),
          sender: "admin",
          text: "Pesan Anda telah kami terima. Admin akan segera membalas. Mohon ditunggu ya!",
          timestamp: new Date().toISOString(),
        };
        updatedRoom.messages.push(reply);
        updatedRoom.lastMessage = reply.text;
        updatedRoom.lastTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        await saveChats(updatedChats);
      }
    }, 2000);
  }
};
