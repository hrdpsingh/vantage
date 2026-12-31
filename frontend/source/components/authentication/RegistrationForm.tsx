import { Lock, LockKeyhole, Mail, User, UserPlus } from "lucide-react";
import { InputField } from "../InputField";
import { AuthenticationForm } from "./AuthenticationForm";

export function RegistrationForm() {
  return (
    <AuthenticationForm title="Register" icon={UserPlus}>
      <InputField
        label="Username"
        icon={User}
        type="text"
        name="username"
        autoComplete="username"
        required
      />
      <InputField
        label="Email"
        icon={Mail}
        type="email"
        name="email"
        autoComplete="email"
        required
      />
      <InputField
        label="Password"
        icon={Lock}
        type="password"
        name="password"
        autoComplete="new-password"
        required
      />
      <InputField
        label="Confirm password"
        icon={LockKeyhole}
        type="password"
        name="confirmPassword"
        autoComplete="new-password"
        required
      />
    </AuthenticationForm>
  );
}
