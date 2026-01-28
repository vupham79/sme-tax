import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface CurrencyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
    value: number;
    onChange: (value: number) => void;
}

export function CurrencyInput({ value, onChange, className, ...props }: CurrencyInputProps) {
    const [displayValue, setDisplayValue] = useState("");

    // Update display value when prop value changes
    useEffect(() => {
        if (value === 0 && displayValue === "") return;
        if (!isNaN(value)) {
            // Avoid formatting if the user is typing (handled in onChange currently but this effect ensures external updates sync)
            // We can check if the parsed display value differs from value
            const numericDisplay = parseInt(displayValue.replace(/\D/g, "") || "0", 10);
            if (numericDisplay !== value) {
                setDisplayValue(new Intl.NumberFormat('vi-VN').format(value));
            }
        }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value;
        const numericValue = parseInt(rawValue.replace(/\D/g, "") || "0", 10);

        setDisplayValue(rawValue); // Allow user to type weird stuff temporarily? 
        // Better: Format immediately as they type mostly works for integers in VN format (dots)

        // Simple approach: Only keep digits.
        const digits = rawValue.replace(/\D/g, "");
        if (digits) {
            const num = parseInt(digits, 10);
            const formatted = new Intl.NumberFormat('vi-VN').format(num);
            setDisplayValue(formatted);
            onChange(num);
        } else {
            setDisplayValue("");
            onChange(0);
        }
    };

    return (
        <Input
            {...props}
            type="text"
            value={displayValue}
            onChange={handleChange}
            className={cn("font-mono", className)}
            placeholder="0"
        />
    );
}
