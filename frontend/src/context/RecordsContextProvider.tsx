import React, { ReactNode, useEffect, useState } from "react";
import { Records } from "../types/records";

interface Props {
    children?: ReactNode;
}

interface RecordsContextValue {
    records: Records | null;
    isLoading: boolean;
    error: string | null;
}

export const RecordsContext = React.createContext<RecordsContextValue>({
    records: null,
    isLoading: true,
    error: null,
});

export const RecordsProvider = ({ children }: Props) => {
    const [records, setRecords] = useState<Records | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function fetchRecords() {
            try {
                const response = await fetch(`${import.meta.env.BASE_URL}records.json`);
                if (!response.ok) {
                    throw new Error(`Failed to load records.json (${response.status})`);
                }

                const parsed = await response.json() as Records;

                if (!parsed) {
                    throw new Error("records.json is empty");
                }

                if (!cancelled) {
                    setRecords(parsed);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : "Could not load records.json");
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        fetchRecords();

        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <RecordsContext.Provider value={{ records, isLoading, error }}>
            {children}
        </RecordsContext.Provider>
    );
};
