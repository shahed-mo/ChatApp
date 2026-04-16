import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  chatId: null,
  user: null,
  isCurrentUserBlocked: false,
  isReceiverBlocked: false,
};

export const ChatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    changeChat: (state, action) => {
      const { chatId, user, currentUser } = action.payload;

      state.chatId = chatId;
      state.user = user;

      state.isCurrentUserBlocked = false;
      state.isReceiverBlocked = false;

      if (user?.blocked?.includes(currentUser.id)) {
        state.isCurrentUserBlocked = true;
      }

      if (currentUser?.blocked?.includes(user.id)) {
        state.isReceiverBlocked = true;
      }
    },

    changeBlock: (state) => {
      state.isReceiverBlocked = !state.isReceiverBlocked;
    },

    resetChat: (state) => {
      state.chatId = null;
      state.user = null;
      state.isCurrentUserBlocked = false;
      state.isReceiverBlocked = false;
    },
  },
});

export const { changeChat, changeBlock, resetChat } = ChatSlice.actions;
export default ChatSlice.reducer;