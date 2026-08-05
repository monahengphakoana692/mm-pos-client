import { useEffect, useState } from "react";
import { Building2, Monitor, Boxes, Package, Palette } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import { useToast } from "./components/ToastContext";
import { getSettings, saveSetting } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerSettings.css";

type TabKey = "business" | "pos" | "inventory" | "layby" | "system";

const tabs: { key: TabKey; label: string; icon: typeof Building2 }[] = [
  { key: "business", label: "Business Information", icon: Building2 },
  { key: "pos", label: "POS Settings", icon: Monitor },
  { key: "inventory", label: "Inventory Settings", icon: Boxes },
  { key: "layby", label: "Layby Settings", icon: Package },
  { key: "system", label: "System Preferences", icon: Palette }
];

export default function ManagerSettingsPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<TabKey>("business");
  const [saving, setSaving] = useState(false);

  const [business, setBusiness] = useState({
    businessName: "M&M Home",
    address: "12 Kingsway Road, Maseru",
    phone: "+266 2231 4000",
    email: "info@mmhome.co.ls",
    taxNumber: "TAX-2026-00118"
  });

  const [pos, setPos] = useState({
    currency: "Lesotho Loti (M)",
    taxRate: "15",
    invoicePrefix: "INV-",
    receiptFooter: "Thank you for shopping at M&M Home!"
  });

  const [inventory, setInventory] = useState({
    lowStockThreshold: "5",
    allowNegativeStock: false
  });

  const [layby, setLayby] = useState({
    defaultDuration: "60",
    minimumDeposit: "25",
    allowCancellation: true
  });

  const [system, setSystem] = useState({
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24-hour"
  });

  useEffect(() => {
    getSettings()
      .then((settings) => {
        setBusiness((current) => ({
          ...current,
          businessName: settings["business.name"] ?? current.businessName,
          address: settings["business.address"] ?? current.address,
          phone: settings["business.phone"] ?? current.phone,
          email: settings["business.email"] ?? current.email,
          taxNumber: settings["business.taxNumber"] ?? current.taxNumber
        }));
        setPos((current) => ({
          ...current,
          currency: settings["pos.currency"] ?? current.currency,
          taxRate: settings["pos.taxRate"] ?? current.taxRate,
          invoicePrefix: settings["pos.invoicePrefix"] ?? current.invoicePrefix,
          receiptFooter: settings["pos.receiptFooter"] ?? current.receiptFooter
        }));
        setInventory((current) => ({
          ...current,
          lowStockThreshold: settings["inventory.lowStockThreshold"] ?? current.lowStockThreshold,
          allowNegativeStock: settings["inventory.allowNegativeStock"] === "true" ? true : settings["inventory.allowNegativeStock"] === "false" ? false : current.allowNegativeStock
        }));
        setLayby((current) => ({
          ...current,
          defaultDuration: settings["layby.defaultDuration"] ?? current.defaultDuration,
          minimumDeposit: settings["layby.minimumDeposit"] ?? current.minimumDeposit,
          allowCancellation: settings["layby.allowCancellation"] === "true" ? true : settings["layby.allowCancellation"] === "false" ? false : current.allowCancellation
        }));
        setSystem((current) => ({
          ...current,
          dateFormat: settings["system.dateFormat"] ?? current.dateFormat,
          timeFormat: settings["system.timeFormat"] ?? current.timeFormat
        }));
      })
      .catch(() => undefined);
  }, []);

  const saveTab = async (label: string) => {
    setSaving(true);
    try {
      if (activeTab === "business") {
        await Promise.all([
          saveSetting("business.name", business.businessName),
          saveSetting("business.address", business.address),
          saveSetting("business.phone", business.phone),
          saveSetting("business.email", business.email),
          saveSetting("business.taxNumber", business.taxNumber)
        ]);
      } else if (activeTab === "pos") {
        await Promise.all([
          saveSetting("pos.currency", pos.currency),
          saveSetting("pos.taxRate", pos.taxRate),
          saveSetting("pos.invoicePrefix", pos.invoicePrefix),
          saveSetting("pos.receiptFooter", pos.receiptFooter)
        ]);
      } else if (activeTab === "inventory") {
        await Promise.all([
          saveSetting("inventory.lowStockThreshold", inventory.lowStockThreshold),
          saveSetting("inventory.allowNegativeStock", String(inventory.allowNegativeStock))
        ]);
      } else if (activeTab === "layby") {
        await Promise.all([
          saveSetting("layby.defaultDuration", layby.defaultDuration),
          saveSetting("layby.minimumDeposit", layby.minimumDeposit),
          saveSetting("layby.allowCancellation", String(layby.allowCancellation))
        ]);
      } else {
        await Promise.all([
          saveSetting("system.dateFormat", system.dateFormat),
          saveSetting("system.timeFormat", system.timeFormat)
        ]);
      }
      toast.show(`${label} saved.`);
    } catch {
      toast.show(`Failed to save ${label}. Please try again.`, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Settings"
        subtitle="Configure business information, POS behaviour and system preferences."
      />

      <div className="m-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`m-tab${activeTab === tab.key ? " m-tab--active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <span className="settings-tab-content">
              <tab.icon size={15} />
              {tab.label}
            </span>
          </button>
        ))}
      </div>

      {activeTab === "business" && (
        <div className="m-card">
          <h3 className="settings-card-title">Business Information</h3>
          <p className="settings-card-subtitle">Details shown on receipts and customer documents.</p>
          <div className="m-form-grid">
            <div className="m-field m-field--full">
              <label htmlFor="set-business-name">Business Name</label>
              <input id="set-business-name" className="m-input" value={business.businessName} onChange={(event) => setBusiness({ ...business, businessName: event.target.value })} />
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="set-business-address">Address</label>
              <input id="set-business-address" className="m-input" value={business.address} onChange={(event) => setBusiness({ ...business, address: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-business-phone">Phone</label>
              <input id="set-business-phone" className="m-input" value={business.phone} onChange={(event) => setBusiness({ ...business, phone: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-business-email">Email</label>
              <input id="set-business-email" className="m-input" value={business.email} onChange={(event) => setBusiness({ ...business, email: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-business-tax">Tax Number</label>
              <input id="set-business-tax" className="m-input" value={business.taxNumber} onChange={(event) => setBusiness({ ...business, taxNumber: event.target.value })} />
            </div>
          </div>
          <div className="settings-actions">
            <button type="button" className="m-btn m-btn--primary" onClick={() => saveTab("Business information")} disabled={saving}>Save Changes</button>
          </div>
        </div>
      )}

      {activeTab === "pos" && (
        <div className="m-card">
          <h3 className="settings-card-title">POS Settings</h3>
          <p className="settings-card-subtitle">Settings that control how the register behaves.</p>
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="set-pos-currency">Currency</label>
              <select id="set-pos-currency" className="m-select-input" value={pos.currency} onChange={(event) => setPos({ ...pos, currency: event.target.value })}>
                <option value="Lesotho Loti (M)">Lesotho Loti (M)</option>
                <option value="South African Rand (R)">South African Rand (R)</option>
                <option value="US Dollar ($)">US Dollar ($)</option>
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="set-pos-tax">Tax Rate (%)</label>
              <input id="set-pos-tax" className="m-input" type="number" value={pos.taxRate} onChange={(event) => setPos({ ...pos, taxRate: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-pos-prefix">Invoice Prefix</label>
              <input id="set-pos-prefix" className="m-input" value={pos.invoicePrefix} onChange={(event) => setPos({ ...pos, invoicePrefix: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-pos-footer">Receipt Footer</label>
              <textarea id="set-pos-footer" className="m-textarea" value={pos.receiptFooter} onChange={(event) => setPos({ ...pos, receiptFooter: event.target.value })} />
            </div>
          </div>
          <div className="settings-actions">
            <button type="button" className="m-btn m-btn--primary" onClick={() => saveTab("POS settings")} disabled={saving}>Save Changes</button>
          </div>
        </div>
      )}

      {activeTab === "inventory" && (
        <div className="m-card">
          <h3 className="settings-card-title">Inventory Settings</h3>
          <p className="settings-card-subtitle">Controls for stock monitoring and reordering.</p>
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="set-inv-threshold">Low Stock Threshold</label>
              <input id="set-inv-threshold" className="m-input" type="number" value={inventory.lowStockThreshold} onChange={(event) => setInventory({ ...inventory, lowStockThreshold: event.target.value })} />
              <span className="settings-hint">Items at or below this level are flagged as low stock.</span>
            </div>
            <label className="m-checkbox-row settings-checkbox">
              <input type="checkbox" checked={inventory.allowNegativeStock} onChange={(event) => setInventory({ ...inventory, allowNegativeStock: event.target.checked })} />
              Allow negative stock levels
            </label>
          </div>
          <div className="settings-actions">
            <button type="button" className="m-btn m-btn--primary" onClick={() => saveTab("Inventory settings")} disabled={saving}>Save Changes</button>
          </div>
        </div>
      )}

      {activeTab === "layby" && (
        <div className="m-card">
          <h3 className="settings-card-title">Layby Settings</h3>
          <p className="settings-card-subtitle">Defaults for new layby agreements.</p>
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="set-layby-duration">Default Layby Duration (days)</label>
              <input id="set-layby-duration" className="m-input" type="number" value={layby.defaultDuration} onChange={(event) => setLayby({ ...layby, defaultDuration: event.target.value })} />
            </div>
            <div className="m-field">
              <label htmlFor="set-layby-deposit">Minimum Deposit (%)</label>
              <input id="set-layby-deposit" className="m-input" type="number" value={layby.minimumDeposit} onChange={(event) => setLayby({ ...layby, minimumDeposit: event.target.value })} />
            </div>
            <label className="m-checkbox-row settings-checkbox">
              <input type="checkbox" checked={layby.allowCancellation} onChange={(event) => setLayby({ ...layby, allowCancellation: event.target.checked })} />
              Allow layby cancellation
            </label>
          </div>
          <div className="settings-actions">
            <button type="button" className="m-btn m-btn--primary" onClick={() => saveTab("Layby settings")} disabled={saving}>Save Changes</button>
          </div>
        </div>
      )}

      {activeTab === "system" && (
        <div className="m-card">
          <h3 className="settings-card-title">System Preferences</h3>
          <p className="settings-card-subtitle">Display formats used across the application.</p>
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="set-sys-date">Date Format</label>
              <select id="set-sys-date" className="m-select-input" value={system.dateFormat} onChange={(event) => setSystem({ ...system, dateFormat: event.target.value })}>
                <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD</option>
              </select>
            </div>
            <div className="m-field">
              <label htmlFor="set-sys-time">Time Format</label>
              <select id="set-sys-time" className="m-select-input" value={system.timeFormat} onChange={(event) => setSystem({ ...system, timeFormat: event.target.value })}>
                <option value="24-hour">24-hour</option>
                <option value="12-hour">12-hour (AM/PM)</option>
              </select>
            </div>
          </div>
          <div className="settings-actions">
            <button type="button" className="m-btn m-btn--primary" onClick={() => saveTab("System preferences")} disabled={saving}>Save Changes</button>
          </div>
        </div>
      )}
    </>
  );
}
