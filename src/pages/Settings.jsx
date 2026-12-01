import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sun, Moon, Download, Trash2, LogOut, UserX, Save, KeyRound } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Input from "../components/common/Input";
import Select from "../components/common/Select";
import Button from "../components/common/Button";
import Modal from "../components/common/Modal";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useFinance } from "../context/FinanceContext";
import { useToast } from "../context/ToastContext";
import { CURRENCIES } from "../utils/constants";
import { validatePasswordChange, validateProfile } from "../utils/validators";
import { downloadFile, exportUserData } from "../services/backupService";

export default function Settings() {
  const { user, updateProfile, changePassword, deleteAccount, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const { currency, updateSettings, clearAllData } = useFinance();
  const toast = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [profileErrors, setProfileErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwErrors, setPwErrors] = useState({});
  const [savingPw, setSavingPw] = useState(false);

  const [confirmClear, setConfirmClear] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    const found = validateProfile(profile);
    setProfileErrors(found);
    if (Object.keys(found).length) return;
    setSavingProfile(true);
    try {
      await updateProfile(profile);
      toast.success("Profile updated.");
    } catch (err) {
      setProfileErrors({ email: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const found = validatePasswordChange(pw);
    setPwErrors(found);
    if (Object.keys(found).length) return;
    setSavingPw(true);
    try {
      await changePassword(pw.current, pw.next);
      setPw({ current: "", next: "", confirm: "" });
      toast.success("Password changed.");
    } catch (err) {
      setPwErrors({ current: err.message });
    } finally {
      setSavingPw(false);
    }
  };

  const exportData = () => {
    downloadFile("expense-tracker-backup.json", exportUserData(user.id), "application/json");
    toast.success("Backup downloaded.");
  };

  const confirmDelete = async (e) => {
    e.preventDefault();
    if (!deletePassword) return setDeleteError("Enter your password to confirm.");
    setDeleting(true);
    try {
      await deleteAccount(deletePassword);
      navigate("/register", { replace: true });
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="Manage your profile, appearance and account." />

      <div className="settings-grid">
        <form className="card section-card" onSubmit={saveProfile} noValidate>
          <h3>Profile</h3>
          <Input label="Full name" value={profile.name} error={profileErrors.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })} />
          <Input label="Email address" type="email" value={profile.email} error={profileErrors.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })} />
          <Button type="submit" icon={Save} loading={savingProfile}>Save profile</Button>
        </form>

        <div className="card section-card">
          <h3>Preferences</h3>
          <Select label="Currency" value={currency}
            onChange={(e) => { updateSettings({ currency: e.target.value }); toast.success("Currency updated."); }}
            options={CURRENCIES.map((c) => ({ value: c.code, label: c.label }))}
          />
          <div className="field">
            <label>Theme</label>
            <div className="segmented" role="group" aria-label="Theme">
              <button type="button" className={theme === "light" ? "active seg-primary" : ""} aria-pressed={theme === "light"} onClick={() => setTheme("light")}>
                <Sun size={15} /> Light
              </button>
              <button type="button" className={theme === "dark" ? "active seg-primary" : ""} aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>
                <Moon size={15} /> Dark
              </button>
            </div>
            <small className="field-hint">Your choice is remembered on this device.</small>
          </div>
          <small className="field-hint">Changing currency only changes how amounts are displayed; no values are converted.</small>
        </div>

        <form className="card section-card" onSubmit={savePassword} noValidate>
          <h3>Change password</h3>
          <Input label="Current password" type="password" autoComplete="current-password" value={pw.current}
            error={pwErrors.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
          <Input label="New password" type="password" autoComplete="new-password" value={pw.next}
            error={pwErrors.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
          <Input label="Confirm new password" type="password" autoComplete="new-password" value={pw.confirm}
            error={pwErrors.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
          <Button type="submit" icon={KeyRound} loading={savingPw}>Update password</Button>
        </form>

        <div className="card section-card">
          <h3>Account</h3>
          <div className="account-actions">
            <Button variant="secondary" icon={Download} onClick={exportData}>Download my data (JSON)</Button>
            <Button variant="secondary" icon={LogOut} onClick={() => { logout(); navigate("/login", { replace: true }); }}>Log out</Button>
            <Button variant="danger" icon={Trash2} onClick={() => setConfirmClear(true)}>Clear all financial data</Button>
            <Button variant="danger" icon={UserX} onClick={() => setDeleteOpen(true)}>Delete account</Button>
          </div>
          <p className="muted small note">
            Data is stored in this browser only (development version). Download a backup before clearing browser data.
          </p>
        </div>
      </div>

      {confirmClear && (
        <ConfirmDialog
          title="Clear all data?"
          confirmLabel="Clear data"
          message="This permanently deletes all your transactions, budgets and savings goals. Your account stays."
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => { clearAllData(); setConfirmClear(false); toast.success("All financial data cleared."); }}
        />
      )}

      {deleteOpen && (
        <Modal title="Delete account" size="sm" onClose={() => setDeleteOpen(false)}>
          <form onSubmit={confirmDelete} noValidate>
            <p className="confirm-message">This permanently deletes your account and all your data. Enter your password to confirm.</p>
            <Input label="Password" type="password" autoComplete="current-password" value={deletePassword} error={deleteError}
              onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(""); }} />
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button type="submit" variant="danger" loading={deleting}>Delete account</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
