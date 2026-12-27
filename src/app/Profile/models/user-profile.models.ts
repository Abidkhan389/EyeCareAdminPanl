/** Body of `GetUserProfileByEmailAndId`. */
export interface UserProfileRequest {
  emailOrPhoneNumber: string;
  userId: string;
}

/** The signed-in user's profile (`VM_GetUserProfileByEmailAndId` on the backend). */
export interface UserProfile {
  userId: string;
  emailorPhoneNumber: string;
  firstName: string;
  lastName: string;
  profilePicture: string | null;
  phoneNumber: string;
}
