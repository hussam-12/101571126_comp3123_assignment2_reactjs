import axiosClient from "./axiosClient";
export const signupUser = async (payload) => (await axiosClient.post("/user/signup", payload)).data;
export const loginUser = async (payload) => (await axiosClient.post("/user/login", payload)).data;
