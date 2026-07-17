import "bootstrap/dist/css/bootstrap.min.css";
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import { useState, useEffect } from "react";
import Container from "react-bootstrap/Container";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Form from "react-bootstrap/Form";
import axios from "axios";

function App() {
  const [dep, setDep] = useState([]);
  const [emp, setEmp] = useState([]);
  const [pro, setPro] = useState([]);
  const [work, setWork] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const depRes = await axios.get("http://localhost:9999/departments");
      const empRes = await axios.get("http://localhost:9999/employees");
      const proRes = await axios.get("http://localhost:9999/projects");
      const workRes = await axios.get("http://localhost:9999/workons");

      setDep(depRes.data);
      setEmp(empRes.data);
      setPro(proRes.data);
      setWork(workRes.data);
    };

    fetchData();
  }, []);

  function getDepartmentName(depId) {
    const department = dep.find((d) => Number(d.id) === Number(depId));

    return department?.depName;
  }

  function handleDepartmentChange(depId) {
    setSelectedDepartments((currentDepartments) =>
      currentDepartments.includes(depId)
        ? currentDepartments.filter((id) => id !== depId)
        : [...currentDepartments, depId],
    );
  }

  const normalizedSearchTerm = searchTerm.trim().toLowerCase();
  const filteredEmployees = emp.filter((employee) => {
    const firstName = employee.empName.firstName.toLowerCase();
    const lastName = employee.empName.lastName.toLowerCase();
    const matchesSearch =
      normalizedSearchTerm === "" ||
      firstName.includes(normalizedSearchTerm) ||
      lastName.includes(normalizedSearchTerm);
    const matchesDepartment =
      selectedDepartments.length === 0 ||
      selectedDepartments.includes(String(employee.depId));

    return matchesSearch && matchesDepartment;
  });

  return (
    <>
      <h1>EMPLOYEE MANAGEMENT SYSTEM</h1>
      <Container fluid>
        <Row>
          <Col xs={2}>
            <Card>
              <Card.Body>
                <Card.Title>
                  Departments
                  <hr></hr>
                </Card.Title>
                {dep.map((dep) => (
                  <Form.Check // prettier-ignore
                    type="checkbox"
                    id={`default-${dep.id}`}
                    label={`${dep.depName}`}
                    key={dep.id}
                    checked={selectedDepartments.includes(dep.id)}
                    onChange={() => handleDepartmentChange(dep.id)}
                  />
                ))}
              </Card.Body>
            </Card>
          </Col>
          <Col xs={10}>
            <Form.Control
              aria-label="Small"
              aria-describedby="inputGroup-sizing-sm"
              placeholder="Tìm kiếm nhân viên theo họ tên"
              style={{ marginBottom: "20px" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Table striped bordered hover>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Salary</th>
                  <th>Gender</th>
                  <th>Department</th>
                  <th>Dependents</th>
                  <th>Projects (Total Hours)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {[...filteredEmployees]
                  .sort((a, b) => b.empSalary - a.empSalary)
                  .map((emp) => {
                    const empWorks = work.filter(
                      (w) => Number(emp.id) === w.empId,
                    );

                    return (
                      <tr key={emp.id}>
                        <td>{emp.id}</td>
                        <td>{emp.empName.firstName + emp.empName.lastName}</td>
                        <td>{emp.empSalary + " VND"}</td>
                        <td>{emp.empGender}</td>
                        <td>{getDepartmentName(emp.depId)}</td>
                        <td>{emp.dependents.length + " người"}</td>
                        <td>
                          {empWorks.map((work, index) => {
                            const project = pro.find(
                              (p) => Number(p.id) === Number(work.proId),
                            );

                            return (
                              <span key={work.id}>
                                {project.proName} ({work.workHours} giờ)
                                {index !== empWorks.length - 1 ? ", " : ""}
                              </span>
                            );
                          })}
                        </td>
                        <td>
                          <Button variant="primary">Details</Button>
                          {<Button variant="danger">Delete</Button>}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </Table>
          </Col>
        </Row>
      </Container>
    </>
  );
}

export default App;
