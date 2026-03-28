export type User = {
  user_id: string;
  full_name: string;
  email: string;
  company: string;
  account_creation_date: string;
  department: string;
  account_status: string;
  last_login_time: string;
};

export type ValidateResponse = {
  authenticated: boolean;
  error?: string;
};
