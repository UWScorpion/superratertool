"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Column, QuestionType, Badge } from "../common/constants";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Dropdown from "./Dropdown";
import Datepicker from "./Datepicker";
import Multiselect from "./Multiselect";
import { BsPersonBadge } from "react-icons/bs";
import { formatDate } from "../common/utils";
import { updateSheetCell } from "../lib/rosterApi";
interface QuestionProps {
  column: Column;
  rowNumber: number;
  onBaseProjectChange?: Function;
}

const Question = ({ column, rowNumber, onBaseProjectChange }: QuestionProps) => {
  const [value, setValue] = useState(column.value);
  const [error, setError] = useState("");
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setValue(column.value);
  }, [column.value]);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  const validateEmail = (email: string, domain: string) => {
    email = email.trim().toLowerCase();
    return email.endsWith(domain);
  };

  const handleTextChange = (
    e: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLTextAreaElement>
  ) => {
    const nextValue = e.target.value;
    setError("");
    setValue(nextValue);
    if (column.validation) {
      if (column.validation.type === "email") {
        if (!validateEmail(nextValue, column.validation.regex)) {
          setError(
            `Invalid Email Address, Should End With ${column.validation.regex} `
          );
          return;
        }
      }
    }
    if (!column.columnNum) {
      return;
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(async () => {
      try {
        await Promise.all([
          updateSheetCell(`Sheet1!${column.columnNum}${rowNumber}`, nextValue),
          updateSheetCell(
            `Sheet1!AI${rowNumber}`,
            `Field: ${column.label}, Date:${formatDate(new Date())}`
          ),
        ]);
      } catch (err) {
        console.error("Failed to save field change:", err);
      }
    }, 400);
  };

  return (
    <div className="mt-8">
      {column.type == QuestionType.INPUT && (
        <div>
          <div className="flex flex-row">
            <Label htmlFor="name">{column.label}</Label>
            <div>
              {column.badge === Badge.NEW_ROLE && (
                <div className="flex flex-row ml-4">
                  <BsPersonBadge color="green" />
                  <div className="text-green-400 text-sm">New</div>
                </div>
              )}
              {column.badge === Badge.NEWBIE && (
                <div className="flex flex-row ml-4">
                  <BsPersonBadge color="pink" />
                  <div className="text-pink-400 text-sm">Newbie</div>
                </div>
              )}
            </div>
          </div>
          <Input
            id="name"
            placeholder={column.placeHolder}
            value={value}
            onChange={(e) => handleTextChange(e)}
          />
          {error && (<div className='text-sm text-red-500'>{error}</div>)}
        </div>
      )}
      {column.type == QuestionType.TEXTAREA && (
        <div>
          <Label htmlFor="name">{column.label}</Label>
          <Textarea
            id="name"
            placeholder={column.placeHolder}
            value={value}
            onChange={(e) => handleTextChange(e)}
          />
        </div>
      )}
      {column.type == QuestionType.SELECTOR && (
        <div>
          <div className="text-sm font-medium">{column.label}</div>
          <Dropdown column={column} rowNumber={rowNumber} onBaseProjectChange={onBaseProjectChange}></Dropdown>
        </div>
      )}
      {column.type == QuestionType.DATEPICKER && (
        <div>
          <div className="text-sm font-medium">{column.label}</div>
          <Datepicker column={column} rowNumber={rowNumber}></Datepicker>
        </div>
      )}
      {column.type == QuestionType.MULTISELECT && (
        <div>
          <div className="text-sm font-medium">{column.label}</div>
          <Multiselect column={column} rowNumber={rowNumber}></Multiselect>
        </div>
      )}
    </div>
  );
};

export default Question;
