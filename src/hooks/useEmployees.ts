import { useEffect, useState } from "react";
import api from "@/services/api";

export function useEmployees() {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    api.get("/users").then((res) => {
      setEmployees(res.data.users);
    });
  }, []);

  return employees;
}
