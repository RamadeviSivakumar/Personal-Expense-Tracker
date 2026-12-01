import { STORAGE_KEYS, getAll, readJSON, removeKey, writeJSON } from "./storageService";
import { deleteAllUserData } from "./backupService";

// LOCAL DEVELOPMENT AUTH ONLY.
// Accounts live in this browser's LocalStorage. Passwords are salted and
// hashed (PBKDF2) so they are never stored in plain text, but anyone with
// access to the browser can still read or edit this data, so this is NOT
// production security. Real authentication (JWT + server-side hashing)
// belongs in the Node.js backend.

const getUsers = () => getAll(STORAGE_KEYS.users);
const saveUsers = (users) => writeJSON(STORAGE_KEYS.users, users);

const toSession = (user) => ({ id: user.id, name: user.name, email: user.email });
const saveSession = (user) => writeJSON(STORAGE_KEYS.session, toSession(user));

const normalizeEmail = (email) => String(email).trim().toLowerCase();

const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes));

const hashPassword = async (password, salt) => {
  if (!globalThis.crypto?.subtle) {
    throw new Error("Secure browser features are unavailable. Open the app on localhost or over HTTPS.");
  }
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: Uint8Array.from(atob(salt), (char) => char.charCodeAt(0)),
      iterations: 210000,
      hash: "SHA-256",
    },
    key,
    256
  );
  return toBase64(new Uint8Array(bits));
};

const createSalt = () => toBase64(crypto.getRandomValues(new Uint8Array(16)));

const findUser = (id) => {
  const user = getUsers().find((u) => u.id === id);
  if (!user) throw new Error("Account not found. Please log in again.");
  return user;
};

const verifyPassword = async (user, password) => {
  if ((await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new Error("Incorrect password.");
  }
};

export const registerUser = async ({ name, email, password }) => {
  const users = getUsers();
  const normalizedEmail = normalizeEmail(email);

  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("Email already registered.");
  }

  const salt = createSalt();
  const newUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };

  saveUsers([...users, newUser]);
  saveSession(newUser);
  return toSession(newUser);
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  const user = getUsers().find((item) => item.email === normalizedEmail);

  // Same message for "no such user" and "wrong password".
  if (!user || (await hashPassword(password, user.salt)) !== user.passwordHash) {
    throw new Error("Invalid email or password.");
  }

  saveSession(user);
  return toSession(user);
};

export const logoutUser = () => removeKey(STORAGE_KEYS.session);

// The saved session, but only if that account still exists.
export const getCurrentUser = () => {
  const session = readJSON(STORAGE_KEYS.session, null);
  if (!session?.id) return null;
  const user = getUsers().find((u) => u.id === session.id);
  return user ? toSession(user) : null;
};

export const updateUserProfile = async (userId, { name, email }) => {
  const users = getUsers();
  const normalizedEmail = normalizeEmail(email);
  if (users.some((u) => u.email === normalizedEmail && u.id !== userId)) {
    throw new Error("That email is already used by another account.");
  }
  const user = findUser(userId);
  const updated = { ...user, name: name.trim(), email: normalizedEmail };
  saveUsers(users.map((u) => (u.id === userId ? updated : u)));
  saveSession(updated);
  return toSession(updated);
};

export const changeUserPassword = async (userId, currentPassword, newPassword) => {
  const user = findUser(userId);
  await verifyPassword(user, currentPassword);
  const salt = createSalt();
  const updated = { ...user, salt, passwordHash: await hashPassword(newPassword, salt) };
  saveUsers(getUsers().map((u) => (u.id === userId ? updated : u)));
};

export const deleteUserAccount = async (userId, password) => {
  const user = findUser(userId);
  await verifyPassword(user, password);
  deleteAllUserData(userId);
  saveUsers(getUsers().filter((u) => u.id !== userId));
  removeKey(STORAGE_KEYS.session);
};
