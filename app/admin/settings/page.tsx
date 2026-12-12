"use client";

import { useEffect, useState } from "react";
import {
    Save,
    Globe,
    Phone,
    Mail,
    MapPin,
    Facebook,
    Youtube,
    Loader2,
    Clock,
    CreditCard,
    Sparkles
} from "lucide-react";
import { getSiteConfig, saveSiteConfig, SiteConfig, defaultSiteConfig } from "@/lib/site-config";
import LechMascot, {
    defaultMascotConfig,
    MASCOT_EXPRESSIONS,
    MASCOT_THEMES,
    MascotConfig,
} from "@/components/zenin/LechMascot";

export default function SiteSettingsPage() {
    const [config, setConfig] = useState<SiteConfig>(defaultSiteConfig);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetch('/api/site-settings')
            .then(res => res.json())
            .then(data => {
                setConfig({
                    ...defaultSiteConfig,
                    ...data,
                    mascot: {
                        ...defaultMascotConfig,
                        ...(data?.mascot || {}),
                    },
                });
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const mascot: MascotConfig = config.mascot || defaultMascotConfig;

    const handleMascotChange = <K extends keyof MascotConfig>(key: K, value: MascotConfig[K]) => {
        setConfig(prev => ({
            ...prev,
            mascot: {
                ...(prev.mascot || defaultMascotConfig),
                [key]: value,
            },
        }));
    };

    const handleChange = (field: keyof SiteConfig, value: any) => {
        setConfig(prev => ({ ...prev, [field]: value }));
    };

    const handleSocialChange = (field: string, value: string) => {
        setConfig(prev => ({
            ...prev,
            social: { ...prev.social, [field]: value }
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const payload = {
                hotline: config.phone,
                email: config.email,
                address: config.address,
                footerText: config.copyright,
                socialLinks: {
                    workingHours: config.workingHours,
                    social: config.social,
                    bankAccount: config.bankAccount,
                    mascot: config.mascot || defaultMascotConfig,
                }
            };
            
            await fetch('/api/admin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            
            window.dispatchEvent(new Event("site-config-changed"));
            alert("Đã lưu cấu hình thành công!");
        } catch (error) {
            alert("Lỗi khi lưu cấu hình!");
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6 pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-gray-900">Cấu hình chung</h1>
                    <p className="text-gray-500 mt-1">Quản lý thông tin website, liên hệ và mạng xã hội</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/30"
                >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Lưu thay đổi
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* General Info */}
                {/* General Info - Removed per user request */}
                {/* <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <h2 className="text-lg font-bold flex items-center gap-2 border-b border-gray-100 pb-3">
                        <Globe className="h-5 w-5 text-blue-600" /> Thông tin chung
                    </h2>
                    ... (removed)
                </div> */}

                {/* Contact Info */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                    <h2 className="text-lg font-bold flex items-center gap-2 border-b border-gray-100 pb-3">
                        <Phone className="h-5 w-5 text-green-600" /> Liên hệ
                    </h2>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Hotline / Zalo</label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                value={config.phone}
                                onChange={(e) => handleChange("phone", e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-lg font-bold text-gray-900 border-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Email CSKH</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                value={config.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-lg font-bold text-gray-900 border-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>



                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Thời gian làm việc</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                            <input
                                value={config.workingHours || ""}
                                onChange={(e) => handleChange("workingHours", e.target.value)}
                                className="w-full pl-9 pr-3 py-2 bg-gray-50 rounded-lg font-medium text-gray-900 border-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Social Media */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 md:col-span-2">
                    <h2 className="text-lg font-bold flex items-center gap-2 border-b border-gray-100 pb-3">
                        <Facebook className="h-5 w-5 text-blue-700" /> Mạng xã hội
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Facebook Fanpage</label>
                            <input
                                value={config.social.facebook}
                                onChange={(e) => handleSocialChange("facebook", e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 rounded-lg font-medium text-gray-900 border-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Zalo Link</label>
                            <input
                                value={config.social.zalo}
                                onChange={(e) => handleSocialChange("zalo", e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 rounded-lg font-medium text-gray-900 border-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                    {/* YouTube and LinkedIn removed per user request */}
                </div>

                {/* AI Sphere Mascot 3D */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5 md:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                        <h2 className="text-lg font-bold flex items-center gap-2 text-gray-900">
                            <Sparkles className="h-5 w-5 text-cyan-600" /> Linh vật 3D Trang chủ (AI Mascot)
                        </h2>
                        <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-semibold text-gray-700">
                            <input
                                type="checkbox"
                                checked={mascot.showHalo}
                                onChange={(e) => handleMascotChange("showHalo", e.target.checked)}
                                className="w-4 h-4 accent-cyan-600 rounded cursor-pointer"
                            />
                            Hiển thị vòng Halo 3D
                        </label>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* Live Preview */}
                        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl bg-[#05070A] border border-gray-800 p-4">
                            <div className="w-[240px] h-[240px]">
                                <LechMascot
                                    theme={mascot.theme}
                                    expression={mascot.expression}
                                    showHalo={mascot.showHalo}
                                />
                            </div>
                            <p className="text-[11px] text-slate-400 text-center mt-1">
                                Di chuột hoặc bấm vào nhân vật để xem thử tương tác. Bấm &quot;Lưu thay đổi&quot; ở trên để áp dụng lên trang chủ.
                            </p>
                        </div>

                        {/* Controls */}
                        <div className="lg:col-span-7 space-y-5">
                            <div>
                                <div className="text-xs font-bold text-gray-500 uppercase mb-2.5">
                                    12 Biểu cảm sống động
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {MASCOT_EXPRESSIONS.map((item) => {
                                        const active = mascot.expression === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => handleMascotChange("expression", item.id)}
                                                className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 text-left transition ${
                                                    active
                                                        ? "bg-cyan-50 border-cyan-500 text-cyan-900 shadow-sm"
                                                        : "bg-gray-50 border-gray-200 text-gray-700 hover:border-cyan-300"
                                                }`}
                                            >
                                                <span className="text-sm">{item.icon}</span>
                                                <span className="truncate">{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <div className="text-xs font-bold text-gray-500 uppercase mb-2.5">
                                    Phối màu công nghệ
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {MASCOT_THEMES.map((t) => {
                                        const active = mascot.theme === t.id;
                                        return (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => handleMascotChange("theme", t.id)}
                                                className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition ${
                                                    active
                                                        ? "bg-cyan-50 border-cyan-500 shadow-sm"
                                                        : "bg-gray-50 border-gray-200 hover:border-cyan-300"
                                                }`}
                                            >
                                                <span
                                                    className="w-7 h-7 rounded-full shrink-0 border border-black/10"
                                                    style={{ background: t.previewBg }}
                                                />
                                                <div className="min-w-0">
                                                    <div className="text-xs font-bold text-gray-900 truncate">{t.name}</div>
                                                    <div className="text-[10px] text-gray-500 truncate">{t.desc}</div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
