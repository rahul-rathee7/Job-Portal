import { createSlice } from "@reduxjs/toolkit";
import { USER_ROLES } from "../utils/constant.js";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        loading: false,
        user: null,
        isAuthenticated: false,
        error: null,
        isAdmin: false,
        isRecruiter: false,
        isStudent: false
    },
    reducers: {
        // Actions
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setUser: (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = !!action.payload;
            
            // Set role-based flags
            if (action.payload) {
                state.isAdmin = action.payload.role === USER_ROLES.ADMIN;
                state.isRecruiter = action.payload.role === USER_ROLES.RECRUITER;
                state.isStudent = action.payload.role === USER_ROLES.STUDENT;
            } else {
                state.isAdmin = false;
                state.isRecruiter = false;
                state.isStudent = false;
            }
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.isAdmin = false;
            state.isRecruiter = false;
            state.isStudent = false;
            state.error = null;
        },
        updateUserProfile: (state, action) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        }
    }
});

export const { 
    setLoading, 
    setUser, 
    setError, 
    clearError, 
    logout, 
    updateUserProfile 
} = authSlice.actions;

export default authSlice.reducer;