import {useEffect, useState} from 'react'
import { useSelector, useDispatch } from 'react-redux'
import './chatList.css'

import search from '../../../assets/images/search.png'
import plus from '../../../assets/images/plus.png'
import minus from '../../../assets/images/minus.png'
import avatar from '../../../assets/images/avatar.png'

import AddUser from '../../Adduser/AddUser'
import { doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from '../../lib/firebase';

import { changeChat } from '../../lib/Redux/ChatSlice';

const ChatList = () => {
  const dispatch = useDispatch();
  const [addMode,setADDMode] = useState(false);
  const [chats,setChats] = useState([]);
  const [searchValue,setSearchValue] = useState('');

  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    if (!currentUser?.id) return;

    const unsub = onSnapshot(
      doc(db, "userchats", currentUser.id),
      async (res) => {
        const items = res.data()?.chats || [];

        const promises = items.map(async (item) => {
          const chatDocRef = doc(db, "chats", item.chatId);
          const chatDocSnap = await getDoc(chatDocRef);

          const userDocRef = doc(db, "users", item.receiverId);
          const userDocSnap = await getDoc(userDocRef);

          return {
            ...item,
            ...chatDocSnap.data(),
            user: userDocSnap.data(),
          };
        });

        const chatData = await Promise.all(promises);

        setChats(chatData.sort((a,b)=>b.updatedAt-a.updatedAt));
      }
    );

    return () => unsub();
  }, [currentUser?.id]);

  const handelSelect = async (chat) => {
    try {
      const userChatRef = doc(db, "userchats", currentUser.id);
      const userChatsSnapshot = await getDoc(userChatRef);

      if (userChatsSnapshot.exists()) {
        const data = userChatsSnapshot.data();
        const chatsArray = data.chats || [];

        const index = chatsArray.findIndex(
          (c) => c.chatId === chat.chatId
        );

        if (index !== -1) {
          chatsArray[index].isSeen = true;

          await updateDoc(userChatRef, {
            chats: chatsArray,
          });
        }
      }

      dispatch(changeChat({
        chatId: chat.chatId,
        user: chat.user,
        currentUser,
      }));

    } catch (err) {
      console.log(err);
    }
  };
  const filteredChats = 
  chats.filter((chat) => chat.user.username.toLowerCase().includes(searchValue.toLowerCase()));

  return (
    <div className='chatList'>
      <div className="search">
        <div className="searchBar">
          <img src={search} alt="Search"/>
          <input type="text" placeholder='Search' value={searchValue} onChange={(e)=>setSearchValue(e.target.value)} />
        </div>

        <img
          src={addMode ? minus : plus}
          alt="Plus"
          className='add'
          onClick={() => setADDMode(!addMode)}
        />
      </div>

      {filteredChats.map((chat) => (
        <div
          className="item"
          key={chat.chatId}
          onClick={() => handelSelect(chat)}
          style={{
            backgroundColor: chat.isSeen ? "transparent" : "#5183fe"
          }}
        >
          <img src={chat.user?.avatar || avatar} alt="Avatar" />

          <div className="texts">
            <span>{chat.user?.username}</span>
            <p>{chat.lastMessage}</p>
          </div>
        </div>
      ))}

      {addMode && <AddUser />}
    </div>
  )
}

export default ChatList