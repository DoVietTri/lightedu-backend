export interface LoginCommand {
  phone: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
}
