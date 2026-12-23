import { useTranslation } from "@/i18n/languageContext";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

import { Badge } from "./ui/badge";
import { useCallback, useEffect, useState } from "react";
import useMediaQuery from "@/hooks/useMediaQuery";
import { supabase } from "@/lib/supabaseClient";

type PriestLoansTabProps = {
  priestId: string;
};

type LoanRow = {
  id: string;
  priest_id: string;
  principal: number;
  emi: number;
  issued_on: string;
  created_at: string;
  loan_notes?: string;
  profiles?: { full_name: string | null; email: string | null };
  closed_on: string;
  last_emi_amount: number;
  total_months: number;
};
const LOAN_QUERY =
  "id, priest_id, principal, emi, issued_on, created_at, loan_notes, profiles!loans_priest_id_fkey(full_name, email), closed_on, last_emi_amount, total_months";

export default function PriestLoansTab({ priestId }: PriestLoansTabProps) {
  const { t } = useTranslation();
  const [loadingData, setLoadingData] = useState(true);
  const [loans, setLoans] = useState<LoanRow[]>([]);
  const [openView, setOpenView] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<LoanRow | null>(null);
  const isDesktop = useMediaQuery("(min-width: 768px)");
  // Load loans data for the priest
  const loadLoanData = useCallback(async () => {
    if (!priestId || Array.isArray(priestId)) return;
    const { data: loanResult } = await supabase
      .from("loans")
      .select(LOAN_QUERY)
      .eq("priest_id", priestId)
      .order("issued_on", { ascending: false })
      .limit(100);

    setLoans((loanResult ?? []) as unknown as LoanRow[]);
  }, [priestId]);

  // Calculate loan details for selected loan
  const calculateLoanDetails = (loan: LoanRow) => {
    const principalDisbursed = loan.principal;
    const monthlyEMI = loan.emi;
    const issuedDate = new Date(loan.issued_on);

    // Calculate first EMI date (issued_on + 1 month)
    const firstEMIDate = new Date(issuedDate);
    firstEMIDate.setMonth(firstEMIDate.getMonth() + 1);

    // Use calculateEmiSummary logic
    const totalMonths = Math.ceil(principalDisbursed / monthlyEMI);
    const lastEmiAmount =
      principalDisbursed % monthlyEMI === 0
        ? monthlyEMI
        : principalDisbursed % monthlyEMI;
    const lastEMIDate = new Date(firstEMIDate);
    lastEMIDate.setMonth(firstEMIDate.getMonth() + totalMonths - 1);

    // Generate EMI list
    const emiList: Array<{ emiNumber: number; date: Date; amount: number }> =
      [];
    for (let i = 0; i < totalMonths; i++) {
      const emiDate = new Date(firstEMIDate);
      emiDate.setMonth(firstEMIDate.getMonth() + i);
      const isLastEmi = i === totalMonths - 1;
      emiList.push({
        emiNumber: i + 1,
        date: emiDate,
        amount: isLastEmi ? lastEmiAmount : monthlyEMI,
      });
    }

    // Calculate months passed since first EMI date
    const today = new Date();
    const monthsPassed = Math.max(
      0,
      (today.getFullYear() - firstEMIDate.getFullYear()) * 12 +
        (today.getMonth() - firstEMIDate.getMonth()),
    );

    // Calculate principal paid (no interest, so EMI = principal payment)
    let principalPaid = 0;
    for (let i = 0; i < Math.min(monthsPassed, totalMonths); i++) {
      principalPaid += emiList[i].amount;
    }
    principalPaid = Math.min(principalPaid, principalDisbursed);

    // Calculate outstanding balance
    const outstandingBalance = Math.max(0, principalDisbursed - principalPaid);

    return {
      emiList,
      principalPaid,
      outstandingBalance,
      firstEMIDate,
    };
  };

  const handleView = (loan: LoanRow) => {
    setSelectedLoan(loan);
    setOpenView(true);
  };

  useEffect(() => {
    const load = async () => {
      loadLoanData();
      setLoadingData(false);
    };
    load();
  }, [priestId, loadLoanData]);

  return (
    <div>
      <div className="rounded-lg overflow-hidden">
        <div className="overflow-auto rounded-lg max-h-[calc(100vh-17rem)] thin-scroll">
          <div className="w-full bg-white border border-gray-200 rounded-lg overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left whitespace-nowrap">
                    {t("adminPriestDetail.principal")}
                  </th>
                  <th className="px-3 py-2 text-left whitespace-nowrap">
                    {t("adminPriestDetail.emi")}
                  </th>
                  <th className="px-3 py-2 text-left whitespace-nowrap">
                    {t("adminPriestDetail.issuedOn")}
                  </th>
                  <th className="px-3 py-2 text-left whitespace-nowrap">
                    {t("common.notes")}
                  </th>
                  <th className="px-3 py-2 text-left whitespace-nowrap">
                    {t("common.status")}
                  </th>
                  <th className="px-3 py-2 text-right whitespace-nowrap">
                    {t("common.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan) => {
                  const closedDate = new Date(loan.closed_on);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  closedDate.setHours(0, 0, 0, 0);
                  const isActive = closedDate >= today;

                  return (
                    <tr
                      key={loan.id}
                      className={`border-t border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedLoan?.id === loan.id ? "bg-indigo-50" : ""
                      }`}
                      onClick={() => handleView(loan)}
                    >
                      <td className="px-3 py-2 text-left whitespace-nowrap">
                        € {loan.principal.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-left whitespace-nowrap">
                        € {loan.emi.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {new Date(loan.issued_on).toLocaleDateString(
                          undefined,
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {loan.loan_notes ?? t("adminPriestDetail.notAvailable")}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        <Badge
                          className={`text-xs font-medium text-white w-fit ${isActive ? "bg-green-500" : "bg-yellow-500"}`}
                        >
                          {isActive ? t("common.active") : t("common.inactive")}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleView(loan);
                          }}
                        >
                          {t("common.view")}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
                {!loans.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-6 text-center text-gray-500"
                    >
                      {t("adminPriestDetail.noLoanEntries")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {isDesktop ? (
        <Dialog
          open={openView}
          onOpenChange={setOpenView}
          aria-describedby="loan-details"
        >
          <DialogContent>
            <DialogHeader className="hidden">
              <DialogTitle></DialogTitle>
            </DialogHeader>
            {selectedLoan && (
              <>
                <div className="pb-4 border-b border-gray-200">
                  <h2 className="text-xl font-semibold text-gray-800">
                    {t("adminPriestDetail.loanDetails")}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {t("adminPriestDetail.summaryOfActiveLoan")}
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  {(() => {
                    const details = calculateLoanDetails(selectedLoan);
                    return (
                      <>
                        <div className="flex gap-2">
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.issuedOnLabel")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {new Date(
                                  selectedLoan.issued_on,
                                ).toLocaleDateString(undefined, {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.firstEmiDate")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {details.firstEMIDate.toLocaleDateString(
                                  undefined,
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.lastEmiDate")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {new Date(
                                  selectedLoan.closed_on,
                                ).toLocaleDateString(undefined, {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between border border-gray-200 rounded-lg py-1 px-2 w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💰</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.principalDisbursed")}
                            </span>
                          </div>
                          <span className="font-semibold text-gray-800">
                            € {selectedLoan.principal.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between border border-gray-200 rounded-lg py-1 px-2 w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💵</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.emiPaidMonthly")}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0">
                            <span className="font-semibold text-gray-800">
                              € {selectedLoan.emi}
                            </span>
                            <span className="text-xs">
                              {selectedLoan.total_months ??
                                t("adminPriestDetail.notAvailable")}{" "}
                              {t("adminPriestDetail.months")}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border border-gray-200 rounded-lg py-1 px-2 w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💶</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.principalPaid")}
                            </span>
                          </div>
                          <span className="font-semibold text-gray-800">
                            € {details.principalPaid.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between border border-gray-200 rounded-lg py-1 px-2 w-full">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💷</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.outstandingBalance")}
                            </span>
                          </div>
                          <span className="font-semibold text-yellow-600">
                            € {details.outstandingBalance.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-gray-600 py-2">
                          {t("adminPriestDetail.emiSchedule")}
                        </span>
                        <div className="h-40 overflow-y-auto border border-gray-200 rounded-lg">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left whitespace-nowrap">
                                  {t("adminPriestDetail.emiNumber")}
                                </th>
                                <th className="px-3 py-2 text-left whitespace-nowrap">
                                  {t("common.date")}
                                </th>
                                <th className="px-3 py-2 text-right whitespace-nowrap">
                                  {t("common.amount")}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {details.emiList.map((emi) => (
                                <tr
                                  key={emi.emiNumber}
                                  className="border-t border-gray-100"
                                >
                                  <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                                    {t("adminPriestDetail.emi")} {emi.emiNumber}
                                  </td>
                                  <td className="px-3 py-2 whitespace-nowrap font-semibold text-gray-800">
                                    {emi.date.toLocaleDateString(undefined, {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </td>
                                  <td className="px-3 py-2 text-right whitespace-nowrap font-semibold text-gray-800">
                                    € {emi.amount.toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </>
            )}

            <DialogFooter>
              <div className="flex justify-end gap-2 items-center w-full">
                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  className="border-gray-300"
                  onClick={() => setOpenView(false)}
                >
                  {t("common.cancel")}
                </Button>
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : (
        <Drawer
          open={openView}
          onOpenChange={setOpenView}
          aria-describedby="loan-details"
        >
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{t("adminPriestDetail.loanDetails")}</DrawerTitle>
              <DrawerDescription>
                {t("adminPriestDetail.summaryOfTheLoan")}
              </DrawerDescription>
            </DrawerHeader>
            {selectedLoan && (
              <>
                <div className="flex flex-col gap-4 p-4 ">
                  {(() => {
                    const details = calculateLoanDetails(selectedLoan);
                    return (
                      <>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.issuedOnLabel")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {new Date(
                                  selectedLoan.issued_on,
                                ).toLocaleDateString(undefined, {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.firstEmiDate")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {details.firstEMIDate.toLocaleDateString(
                                  undefined,
                                  {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  },
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2 border border-gray-200 rounded-lg p-1 w-full">
                            <span className="text-xl">📅</span>
                            <div className="flex flex-col gap-0 text-sm">
                              <span className="text-gray-700">
                                {t("adminPriestDetail.lastEmiDate")}
                              </span>
                              <span className="font-semibold text-gray-800">
                                {new Date(
                                  selectedLoan.closed_on,
                                ).toLocaleDateString(undefined, {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💰</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.principalDisbursed")}
                            </span>
                          </div>
                          <span className="font-semibold text-gray-800">
                            € {selectedLoan.principal.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💵</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.emiPaidMonthly")}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0">
                            <span className="font-semibold text-gray-800">
                              € {selectedLoan.emi}
                            </span>
                            <span className="text-xs">
                              {selectedLoan.total_months}{" "}
                              {t("adminPriestDetail.months")}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💶</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.principalPaid")}
                            </span>
                          </div>
                          <span className="font-semibold text-gray-800">
                            € {details.principalPaid.toFixed(2)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">💷</span>
                            <span className="text-gray-700">
                              {t("adminPriestDetail.outstandingBalance")}
                            </span>
                          </div>
                          <span className="font-semibold text-yellow-600">
                            € {details.outstandingBalance.toFixed(2)}
                          </span>
                        </div>

                        <span className="text-xs font-medium text-gray-600 py-2">
                          {t("adminPriestDetail.emiSchedule")}
                        </span>
                        <div className="h-40 overflow-y-auto border border-gray-200 rounded-lg">
                          <table className="min-w-full text-sm">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left whitespace-nowrap">
                                  {t("adminPriestDetail.emiNumber")}
                                </th>
                                <th className="px-3 py-2 text-left whitespace-nowrap">
                                  {t("common.date")}
                                </th>
                                <th className="px-3 py-2 text-right whitespace-nowrap">
                                  {t("common.amount")}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {details.emiList.map((emi) => (
                                <tr
                                  key={emi.emiNumber}
                                  className="border-t border-gray-100"
                                >
                                  <td className="px-3 py-2 whitespace-nowrap text-gray-700">
                                    {t("adminPriestDetail.emi")} {emi.emiNumber}
                                  </td>
                                  <td className="px-3 py-2 whitespace-nowrap font-semibold text-gray-800">
                                    {emi.date.toLocaleDateString(undefined, {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </td>
                                  <td className="px-3 py-2 text-right whitespace-nowrap font-semibold text-gray-800">
                                    € {emi.amount.toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </>
            )}
            <DrawerFooter>
              <Button
                size="sm"
                type="button"
                variant="outline"
                onClick={() => setOpenView(false)}
              >
                {t("common.cancel")}
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}
