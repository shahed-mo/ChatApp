import { useEffect, useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import "./chat.css";

import avatar from "../../assets/images/avatar.png";
import phone from "../../assets/images/phone.png";
import video from "../../assets/images/video.png";
import info from "../../assets/images/info.png";
import emojiIcon from "../../assets/images/emoji.png";
import imgIcon from "../../assets/images/img.png";
import camera from "../../assets/images/camera.png";
import mic from "../../assets/images/mic.png";

import { uploadToCloudinary } from "../lib/cloudinary";

import {
  arrayUnion,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";

import { db } from "../lib/firebase";
import { useSelector } from "react-redux";

const Chat = () => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [chat, setChat] = useState(null);
  const [message, setMessage] = useState("");

  const [imgFile, setImgFile] = useState({
    file: null,
    url: "",
  });

  const { chatId, user, isReceiverBlocked, isCurrentUserBlocked } =
    useSelector((state) => state.chat);

  const { currentUser } = useSelector((state) => state.user);

  const endRef = useRef(null);

  // scroll
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat?.messages]);

  // realtime chat
  useEffect(() => {
    if (!chatId) return;

    const unSub = onSnapshot(doc(db, "chats", chatId), (res) => {
      setChat(res.data());
    });

    return () => unSub();
  }, [chatId]);

  // emoji
  const handleEmoji = (e) => {
    setMessage((prev) => prev + e.emoji);
    setShowEmojiPicker(false);
  };

  // image
  const handleImg = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImgFile({
      file,
      url: URL.createObjectURL(file),
    });
  };

  // SEND MESSAGE (WITH BLOCK)
  const handleSend = async () => {
    if (!chatId || !user?.id) return;
    if (!message.trim() && !imgFile.file) return;

    // 🚫 BLOCK CHECK
    if (isReceiverBlocked || isCurrentUserBlocked) return;

    let uploadedImg = "";

    try {
      if (imgFile.file) {
        uploadedImg = await uploadToCloudinary(imgFile.file);
      }
    } catch (err) {
      console.log("UPLOAD ERROR:", err);
    }

    try {
      await updateDoc(doc(db, "chats", chatId), {
        messages: arrayUnion({
          senderId: currentUser.id,
          text: message,
          createAt: Date.now(),
          img: uploadedImg || "",
        }),
      });

      const userIds = [currentUser.id, user.id];

      await Promise.all(
        userIds.map(async (id) => {
          const userChatRef = doc(db, "userchats", id);
          const snap = await getDoc(userChatRef);

          if (snap.exists()) {
            const data = snap.data();
            const chats = data.chats || [];

            const index = chats.findIndex((c) => c.chatId === chatId);

            if (index !== -1) {
              chats[index].lastMessage = message || "📷 Image";
              chats[index].isSeen = id === currentUser.id;
              chats[index].updatedAt = Date.now();

              await updateDoc(userChatRef, { chats });
            }
          }
        })
      );

      setMessage("");
      setImgFile({ file: null, url: "" });
    } catch (err) {
      console.log("FIREBASE ERROR:", err);
    }
  };

  return (
    <div className="chat">
      {/* TOP */}
      <div className="top">
        <div className="user">
          <img src={user?.avatar || avatar} alt="" />
          <div className="texts">
            <span>{user?.username}</span>
            <p>Online</p>
          </div>
        </div>

        <div className="icons">
          <img src={phone} alt="" />
          <img src={video} alt="" />
          <img src={info} alt="" />
        </div>
      </div>

      {/* CENTER */}
      <div className="center">
        {chat?.messages?.map((m, i) => (
          <div
            className={`message ${
              m.senderId === currentUser.id ? "own" : ""
            }`}
            key={m.createAt + i}
          >
            {m.img && <img src={m.img} alt="" className="imgfile" />}

            <div className="texts">
              <p>{m.text}</p>
            </div>
          </div>
        ))}

        {imgFile.url && (
          <div className="message own">
            <div className="texts">
              <img
                src={imgFile.url}
                alt=""
                style={{ width: "300px", borderRadius: "10px" }}
              />
            </div>
          </div>
        )}

        <div ref={endRef}></div>
      </div>

      {/* BOTTOM */}
      <div className="bottom">
        <div className="icons">
          <label htmlFor="file">
            <img src={imgIcon} alt="" />
          </label>

          <input
            type="file"
            id="file"
            style={{ display: "none" }}
            onChange={handleImg}
          />

          <img src={camera} alt="" />
          <img src={mic} alt="" />
        </div>

        <input
          type="text"
          placeholder={
            isReceiverBlocked || isCurrentUserBlocked
              ? "You can't send messages"
              : "Type a message..."
          }
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isReceiverBlocked || isCurrentUserBlocked}
        />

        <div className="emoji">
          <img
            src={emojiIcon}
            alt=""
            onClick={() => setShowEmojiPicker((p) => !p)}
          />

          {showEmojiPicker && (
            <div className="picker">
              <EmojiPicker onEmojiClick={handleEmoji} />
            </div>
          )}
        </div>

        <button
          className="sendButton"
          onClick={handleSend}
          disabled={isReceiverBlocked || isCurrentUserBlocked}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chat;