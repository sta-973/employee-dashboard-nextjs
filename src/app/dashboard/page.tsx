"use client";

import {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";
import { useEmployees } from "@/hooks/useEmployees";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/store/store";
import { logout } from "@/store/authSlice";

type Employee = {
  id: number;
  firstName: string;
  email: string;
};

export default function DashboardPage() {
  const employees = useEmployees();

  const [search, setSearch] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const dispatch = useDispatch();

  const userName = useSelector(
    (state: RootState) => state.auth.userName
  );

  useEffect(() => {
    inputRef.current?.focus();

    const savedEmployees = localStorage.getItem("employees");

    if (savedEmployees) {
      setEmployeeList(JSON.parse(savedEmployees));
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.setItem(
      "employees",
      JSON.stringify(employeeList)
    );
  }, [employeeList, isLoaded]);

  useEffect(() => {
    const savedEmployees = localStorage.getItem("employees");

    if (savedEmployees) {
      const parsed = JSON.parse(savedEmployees);
 
      if (parsed.length > 0) {
        setEmployeeList(parsed);
      } else if (employees.length > 0) {
        setEmployeeList(employees);
      }
    } else if (employees.length > 0) {
      setEmployeeList(employees);
    }

    setIsLoaded(true);
  }, [employees]);

  useEffect(() => {
    if (employeeList.length > 0) {
      localStorage.setItem(
        "employees",
        JSON.stringify(employeeList)
      );
    }
  }, [employeeList]);

  const handleSearch = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
    },
    []
  );

  useEffect(() => {
    const savedUser = localStorage.getItem("userName");

    if (!savedUser) {
      router.push("/");
      return;
    }
    inputRef.current?.focus();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("userName");
    dispatch(logout());
    router.push("/");
  };

  const allEmployees = employeeList;

  const handleAddEmployee = () => {
    if (!newName || !newEmail) {
      alert("Nama dan email wajib diisi");
      return;
    }

    if (editingId) {
      setEmployeeList((prev) =>
        prev.map((emp) =>
          emp.id === editingId
            ? {
                ...emp,
                firstName: newName,
                email: newEmail,
              }
            : emp
        )
      );

      setEditingId(null);
    } else {
      const newEmployee = {
        id: allEmployees.length + 1,
        firstName: newName,
        email: newEmail,
      };

      setEmployeeList((prev) => [...prev, newEmployee]);
    }

    setNewName("");
    setNewEmail("");
  };

  const handleEditEmployee = (emp: Employee) => {
    setNewName(emp.firstName);
    setNewEmail(emp.email);
    setEditingId(emp.id);
  };

  const handleDeleteEmployee = (id: number) => {
    setEmployeeList((prev) =>
      prev.filter((emp) => emp.id !== id)
    );
  };

  const filteredEmployees = useMemo(() => {
    return allEmployees.filter((emp: Employee) =>
      emp.firstName.toLowerCase().includes(search.toLowerCase())
    );
  }, [allEmployees, search]);
 
  const totalPages = Math.ceil(
    filteredEmployees.length / itemsPerPage
  );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  ); 

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">
          Employee Management Dashboard
        </h1>

        <p className="mb-4 text-lg">
          Welcome,{" "}
          <span className="font-semibold">{userName}</span>
        </p>

        <button
          onClick={handleLogout}
          className="mb-4 border rounded-lg px-4 py-2"
        >
          Logout
        </button>

        <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Employee name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="border rounded-lg p-3"
          />

          <input
            type="email"
            placeholder="Employee email"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            className="border rounded-lg p-3"
          />

          <button
            onClick={handleAddEmployee}
            className="border rounded-lg p-3 font-semibold"
          >
            {editingId ? "Update Employee" : "Add Employee"}
          </button>
        </div>

        <input
          ref={inputRef}
          type="text"
          placeholder="Search employee..."
          value={search}
          onChange={handleSearch}
          className="mb-4 w-full border rounded-lg p-3"
        />

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3">No</th>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Action</th>
              </tr>
            </thead>

            <tbody>
              {paginatedEmployees.map((emp: Employee, index) => (
                <tr key={emp.id} className="border-b">
                  <td className="p-3">{index + 1}</td>
                  <td className="p-3">{emp.firstName}</td>
                  <td className="p-3">{emp.email}</td>
                  <td className="p-3">
                    <button
                      onClick={() =>
                        handleEditEmployee(emp)
                      }
                      className="border rounded px-3 py-1 mr-2"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        handleDeleteEmployee(emp.id)
                      }
                      className="border rounded px-3 py-1"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
             <div className="mt-4 flex gap-2">
               <button
                 onClick={() =>
                   setCurrentPage((prev) => Math.max(prev - 1, 1))
                 }
                 className="border rounded px-3 py-1"
               >
                 Prev
               </button>

               <span>Page {currentPage} of {totalPages}</span>

               <button
                 onClick={() =>
                   setCurrentPage((prev) =>
                     Math.min(prev + 1, totalPages)
                   )
                 }
                 className="border rounded px-3 py-1"
               >
                 Next
               </button>
             </div>
        </div>
      </div>
    </main>
  );
}
