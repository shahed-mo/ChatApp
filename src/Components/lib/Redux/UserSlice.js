import { createSlice,createAsyncThunk } from "@reduxjs/toolkit";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

const initialState = {
    currentUser: null,
    isLoading: false,
};
export const fetchUserInfo = createAsyncThunk(
    "user/fetchUserInfo",
    async(uid)=>{
        if(!uid){
            return null;
        }
        try{
            const docRef = doc(db, "users", uid);
            const docSnap = await getDoc(docRef);
            if (docSnap.exists()) {
                return docSnap.data();
            }
            else{
                return null;
            }
        }
        catch(error){
            console.error("Error fetching user info:",error);
            return null;
        }
    }
)
export const userSlice = createSlice({
    name: "user",
    initialState,
    reducers:{
    },
    extraReducers: (builder) => {
  builder
    .addCase(fetchUserInfo.pending, (state) => {
      state.isLoading = true;
    })

    .addCase(fetchUserInfo.fulfilled, (state, action) => {
      state.currentUser = action.payload;
      state.isLoading = false;
    })

    .addCase(fetchUserInfo.rejected, (state) => {
      state.isLoading = false;
      state.currentUser = null;
    });
}
});

// export const { signOut } = userSlice.actions;

export default userSlice.reducer;