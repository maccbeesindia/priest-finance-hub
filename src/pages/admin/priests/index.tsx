import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useUser } from "@/hooks/useUser";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useTranslation } from "@/i18n/languageContext";
import Loader from "@/components/ui/loader";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { showToast } from "@/utils/toaster";

type PriestRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  address: string | null;
  active: boolean;
  photo: string | null;
  province: string | null;
  diocese: string | null;
};

type ProvinceOption = {
  id: string;
  province_name: string;
};

type DioceseOption = {
  id: string;
  diocese_name: string;
};

export default function AdminPriests() {
  const { user, loading } = useUser();
  const router = useRouter();
  const { t } = useTranslation();
  const [priests, setPriests] = useState<PriestRow[]>([]);
  const [provinces, setProvinces] = useState<ProvinceOption[]>([]);
  const [selectedProvince, setSelectedProvince] = useState<string>("");
  const [dioceses, setDioceses] = useState<DioceseOption[]>([]);
  const [selectedDiocese, setSelectedDiocese] = useState<string>("");
  const [loadingData, setLoadingData] = useState(true);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [savingPriest, setSavingPriest] = useState(false);
  const [addPriestError, setAddPriestError] = useState("");
  const [newPriest, setNewPriest] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    province: "",
    diocese: "",
    dateOfBirth: "",
    visaNumber: "",
    visaCategory: "",
    visaExpiryDate: "",
    passportNumber: "",
  });
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login-admin");
      return;
    }

    const load = async () => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();

      if (!profile || profile.role !== "admin") {
        router.replace("/login-admin");
        return;
      }

      const { data: provinceRows } = await supabase
        .from("provinces")
        .select("id, province_name")
        .order("province_name", { ascending: true });

      setProvinces((provinceRows ?? []) as ProvinceOption[]);

      const { data, error } = await supabase
        .from("profiles")
        .select(
          `
          id,
          email,
          full_name,
          phone,
          address,
          active,
          photo,
          province,
          diocese
        `,
        )
        .eq("role", "priest")
        .order("full_name", { ascending: true });

      if (error) {
        console.error(error);
      } else {
        const mappedPriests = (data ?? []).map((row: any) => ({
          id: row.id,
          email: row.email,
          full_name: row.full_name,
          phone: row.phone ?? null,
          address: row.address ?? null,
          active: row.active,
          photo: row.photo ?? null,
          province: row.province ?? null,
          diocese: row.diocese ?? null,
        })) as PriestRow[];

        setPriests(mappedPriests);
      }
      setLoadingData(false);

      const { data: dioceseRows } = await supabase
        .from("dioceses")
        .select("id, diocese_name");
      setDioceses(dioceseRows || []);
    };

    load();
  }, [user, loading, router]);

  const filteredPriests = priests.filter((p) => {
    const matchesProvince =
      !selectedProvince || p.province === selectedProvince;
    const matchesDiocese = !selectedDiocese || p.diocese === selectedDiocese;
    const matchesSearch = !search.trim()
      ? true
      : (p.full_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
        (p.email ?? "").toLowerCase().includes(search.toLowerCase());

    return matchesProvince && matchesDiocese && matchesSearch;
  });

  const toggleActive = async (id: string, value: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ active: value })
      .eq("id", id);
    if (error) {
      console.error(error);
      return;
    }
    setPriests((prev) =>
      prev.map((p) => (p.id === id ? { ...p, active: value } : p)),
    );
  };

  const openPriestDetail = (priest: PriestRow) => {
    router.push(`/admin/priests/${priest.id}`);
  };

  const updateNewPriest = (field: keyof typeof newPriest, value: string) => {
    setNewPriest((current) => ({ ...current, [field]: value }));
  };

  const addPriest = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddPriestError("");
    setSavingPriest(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) {
        showToast(t("errors.sessionexpired"), "error");
        return;
      }
      const response = await fetch("/api/admin/create-priest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(newPriest),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        showToast(
          result.error || t("adminPriests.createPriestRequestFailed"),
          "error",
        );
        return;
      }

      setPriests((current) =>
        [
          ...current,
          {
            id: result.id,
            email: result.email,
            full_name: result.full_name,
            phone: newPriest.phone.trim() || null,
            address: newPriest.address.trim() || null,
            active: true,
            photo: null,
            province: newPriest.province || null,
            diocese: newPriest.diocese || null,
          },
        ].sort((a, b) => (a.full_name ?? "").localeCompare(b.full_name ?? "")),
      );
      setAddOpen(false);
      setAddPriestError("");
      setNewPriest({
        fullName: "",
        email: "",
        password: "",
        phone: "",
        address: "",
        province: "",
        diocese: "",
        dateOfBirth: "",
        visaNumber: "",
        visaCategory: "",
        visaExpiryDate: "",
        passportNumber: "",
      });
      showToast(t("adminPriests.priestCreated"), "success");
    } catch (error: any) {
      console.error("Unable to add priest:", error);
      const message =
        error instanceof Error
          ? error.message
          : t("adminPriests.createPriestFailed");
      setAddPriestError(message);
      showToast(message, "error");
    } finally {
      setSavingPriest(false);
    }
  };

  if (loading || loadingData) {
    return <Loader />;
  }

  return (
    <div className="space-y-4 ">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
          {t("adminPriests.title")}
        </h1>
        <Button
          type="button"
          className="bg-indigo-600 hover:bg-indigo-700"
          onClick={() => setAddOpen(true)}
        >
          {t("adminPriests.addPriest")}
        </Button>
      </div>

      {/* Dialog */}
      <Dialog
        open={addOpen}
        onOpenChange={(open) => {
          setAddOpen(open);
          if (open) setAddPriestError("");
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t("adminPriests.addPriest")}</DialogTitle>
            <DialogDescription>
              {t("adminPriests.createPriestDescription")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={addPriest} className="space-y-4">
            {addPriestError && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {addPriestError}
              </div>
            )}
            <section className="grid gap-3 sm:grid-cols-2 p-0">
              <h3 className="sm:col-span-2 text-sm font-semibold">
                {t("adminPriests.accountDetails")}
              </h3>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-name"
              >
                {t("adminPriests.fullName")}
                <input
                  id="new-priest-name"
                  autoComplete="name"
                  placeholder={t("adminPriests.fullNamePlaceholder")}
                  className="input input-bordered w-full"
                  value={newPriest.fullName}
                  onChange={(e) => updateNewPriest("fullName", e.target.value)}
                  required
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-email"
              >
                {t("adminPriests.emailAddress")}
                <input
                  id="new-priest-email"
                  autoComplete="email"
                  placeholder={t("adminPriests.emailPlaceholder")}
                  className="input input-bordered w-full"
                  type="email"
                  value={newPriest.email}
                  onChange={(e) => updateNewPriest("email", e.target.value)}
                  required
                />
              </label>
              <label
                className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-password"
              >
                {t("adminPriests.temporaryPassword")}{" "}
                <span className="font-normal text-gray-500">
                  ({t("adminPriests.passwordHint")})
                </span>
                <input
                  id="new-priest-password"
                  autoComplete="new-password"
                  placeholder={t("adminPriests.temporaryPasswordPlaceholder")}
                  className="input input-bordered w-full"
                  type="password"
                  minLength={6}
                  value={newPriest.password}
                  onChange={(e) => updateNewPriest("password", e.target.value)}
                  required
                />
              </label>
            </section>
            <section className="grid gap-3 sm:grid-cols-2 p-0">
              <h3 className="sm:col-span-2 text-sm font-semibold">
                {t("adminPriests.priestDetailsOptional")}
              </h3>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-phone"
              >
                {t("adminPriests.phoneNumber")}
                <input
                  id="new-priest-phone"
                  autoComplete="tel"
                  placeholder={t("adminPriests.phonePlaceholder")}
                  className="input input-bordered w-full"
                  type="tel"
                  value={newPriest.phone}
                  onChange={(e) => updateNewPriest("phone", e.target.value)}
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-dob"
              >
                {t("adminPriests.dateOfBirth")}
                <input
                  id="new-priest-dob"
                  className="input input-bordered w-full mt-1"
                  type="date"
                  placeholder="Select date of birth"
                  value={newPriest.dateOfBirth}
                  onChange={(e) =>
                    updateNewPriest("dateOfBirth", e.target.value)
                  }
                />
              </label>
              <label
                className="sm:col-span-2 flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-address"
              >
                {t("adminPriests.address")}
                <input
                  id="new-priest-address"
                  autoComplete="street-address"
                  placeholder={t("adminPriests.addressPlaceholder")}
                  className="input input-bordered w-full"
                  value={newPriest.address}
                  onChange={(e) => updateNewPriest("address", e.target.value)}
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-province"
              >
                {t("adminPriests.province")}
                <select
                  id="new-priest-province"
                  className="input input-bordered w-full"
                  value={newPriest.province}
                  onChange={(e) => updateNewPriest("province", e.target.value)}
                >
                  <option value="">{t("adminPriests.selectProvince")}</option>
                  {provinces.map((province) => (
                    <option key={province.id} value={province.id}>
                      {province.province_name}
                    </option>
                  ))}
                </select>
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-diocese"
              >
                {t("adminPriests.diocese")}
                <select
                  id="new-priest-diocese"
                  className="input input-bordered w-full"
                  value={newPriest.diocese}
                  onChange={(e) => updateNewPriest("diocese", e.target.value)}
                >
                  <option value="">{t("adminPriests.selectDiocese")}</option>
                  {dioceses.map((diocese) => (
                    <option key={diocese.id} value={diocese.id}>
                      {diocese.diocese_name}
                    </option>
                  ))}
                </select>
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-passport"
              >
                {t("adminPriests.passportNumber")}
                <input
                  id="new-priest-passport"
                  autoComplete="off"
                  placeholder={t("adminPriests.passportNumberPlaceholder")}
                  className="input input-bordered w-full"
                  value={newPriest.passportNumber}
                  onChange={(e) =>
                    updateNewPriest("passportNumber", e.target.value)
                  }
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-visa-number"
              >
                {t("adminPriests.visaNumber")}
                <input
                  id="new-priest-visa-number"
                  placeholder={t("adminPriests.visaNumberPlaceholder")}
                  className="input input-bordered w-full"
                  value={newPriest.visaNumber}
                  onChange={(e) =>
                    updateNewPriest("visaNumber", e.target.value)
                  }
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-visa-category"
              >
                {t("adminPriests.visaCategory")}
                <input
                  id="new-priest-visa-category"
                  placeholder={t("adminPriests.visaCategoryPlaceholder")}
                  className="input input-bordered w-full"
                  value={newPriest.visaCategory}
                  onChange={(e) =>
                    updateNewPriest("visaCategory", e.target.value)
                  }
                />
              </label>
              <label
                className="flex flex-col gap-1 text-xs font-medium text-gray-700"
                htmlFor="new-priest-visa-expiry"
              >
                {t("adminPriests.visaExpiryDate")}
                <input
                  id="new-priest-visa-expiry"
                  className="input input-bordered w-full mt-1"
                  type="date"
                  placeholder="Select visa expiry date"
                  value={newPriest.visaExpiryDate}
                  onChange={(e) =>
                    updateNewPriest("visaExpiryDate", e.target.value)
                  }
                />
              </label>
            </section>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                disabled={savingPriest}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700"
                disabled={savingPriest}
              >
                {savingPriest
                  ? t("adminPriests.creatingPriest")
                  : t("adminPriests.createPriest")}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Search filter */}
      <div className="bg-white border border-gray-200 rounded-lg px-2 py-2 flex flex-col md:flex-row justify-between md:items-end gap-2">
        <div className="flex gap-2">
          <div className="flex flex-col flex-1 md:flex-none gap-1">
            <label className="text-xs font-medium text-gray-600">
              {t("adminPriests.searchLabel")}
            </label>
            <input
              className="input w-full md:max-w-xs"
              placeholder={t("adminPriests.searchPlaceholder")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1 md:w-56">
            <label className="text-xs font-medium text-gray-600">
              Province
            </label>
            <select
              className="input"
              value={selectedProvince}
              onChange={(e) => {
                setSelectedDiocese("");
                setSelectedProvince(e.target.value);
              }}
            >
              <option value="">All Provinces</option>
              {provinces.map((province) => (
                <option key={province.id} value={province.id}>
                  {province.province_name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 md:w-56">
            <label className="text-xs font-medium text-gray-600">
              {t("priestProfile.diocese")}
            </label>
            <select
              className="input"
              value={selectedDiocese}
              onChange={(e) => {
                setSelectedProvince("");
                setSelectedDiocese(e.target.value);
              }}
            >
              <option value="">All Dioceses</option>
              {dioceses.map((diocese) => (
                <option key={diocese.id} value={diocese.id}>
                  {diocese.diocese_name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Badge className="text-xs font-medium text-white bg-green-500 w-fit">
          {filteredPriests.length} {t("adminPriests.priestsCount")}
        </Badge>
      </div>

      {/* table filter */}
      <div className="p-1 rounded-lg bg-white border border-gray-200 overflow-hidden">
        <div className="overflow-auto rounded-lg max-h-[calc(100vh-18.5rem)] thin-scroll">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 sticky top-0 z-30">
              <tr>
                <th className="px-3 py-2 text-left">{t("common.name")}</th>
                <th className="px-3 py-2 text-left">{t("common.email")}</th>
                <th className="px-3 py-2">{t("common.active")}</th>
              </tr>
            </thead>
            <tbody>
              {filteredPriests.map((p) => (
                <tr
                  key={p.id}
                  className="border-t border-gray-100 cursor-pointer hover:bg-gray-100"
                  onClick={() => openPriestDetail(p)}
                >
                  <td className="px-3 py-2 cursor-pointer">
                    <p> {p.full_name}</p>
                  </td>
                  <td className="px-3 py-2">{p.email}</td>
                  <td
                    className="px-3 py-2 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Switch
                      checked={p.active}
                      onCheckedChange={(checked) =>
                        toggleActive(p.id, checked as boolean)
                      }
                    />
                  </td>
                </tr>
              ))}

              {!filteredPriests.length && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-6 text-center text-sm text-gray-500"
                  >
                    {t("adminPriests.noPriestsFound")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
