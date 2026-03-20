import { useState, useMemo } from "react";

export function useApiFlags() {
  const [apiEnable, setApiEnable] = useState({
    project: true,
    weekly: false,
    submit: false,
  });

  const [loading, setLoading] = useState({
    project: true,
    weekly: true,
    submit: false,
  });

  const enableApi = (key) => {
    setApiEnable((e) => ({ ...e, [key]: true }));
    setLoading((l) => ({ ...l, [key]: true }));
  };

  const disableApi = (key) => {
    setApiEnable((e) => ({ ...e, [key]: false }));
    setLoading((l) => ({ ...l, [key]: false }));
  };

  const isLoading = useMemo(
    () => Object.values(loading).some(Boolean),
    [loading]
  );

  return {
    apiEnable,
    loading,
    isLoading,
    enableApi,
    disableApi,
  };
}
