import { useState, useEffect } from 'react'
import { Container, Form, Button, ListGroup, Row, Col } from 'react-bootstrap';

const API_URL = 'https://employees-three.vercel.app/employees';

function EmployeeDashboard() {
    const [employees, setEmployees] = useState([]);
    const [department, setDepartment] = useState('');
    const [totalEmployees, setTotalEmployees] = useState(0);
    const [errorMessage, setErrorMessage] = useState('');

    const fetchEmployees = () => {
        fetch(API_URL)
            .then((res) => res.json())
            .then((data) => { setEmployees(data); setTotalEmployees(data.length); })
            .catch((err) => { console.error(err); setErrorMessage(err.message); });
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleFilter = async (e) => {
        e.preventDefault();

        if (!department) {
            setErrorMessage('Please input department.');
            return;
        }

        try {
            setErrorMessage('');

            const response = await fetch(`${API_URL}/department/${department}`);
            const data = await response.json();

            if (response.status === 404) {
                setEmployees([]);
                setErrorMessage(data.error);
                setTotalEmployees(0);
                return;
            }

            setTotalEmployees(data.length);
            setEmployees(data);
        } catch (error) {
            console.error(error);
            setErrorMessage('Failed to fetch employees');
        }

        setDepartment('');
    };

    const longestServing = totalEmployees > 0 ? employees.reduce((max, employee) => employee.yearsAtCompany > max.yearsAtCompany ? employee : max) : null;

    return (
        <Container className='mt-3'>
            <h1 className='mt-3 text-center'>🏢 Company Portal</h1>
            <h2>📊 Employee Stats Dashboard</h2>

            <Form onSubmit={handleFilter}>
                <Row>
                    <Col>
                        <Form.Group className="mb-3" controlId="filterInput">
                            <Form.Control type="text" value={department} onChange={e => setDepartment(e.target.value)} placeholder='Department' />
                        </Form.Group>
                    </Col>
                    <Col>
                        <Button variant='primary' type='submit'>Filter</Button>
                        <Button variant="secondary" className='mx-1' onClick={fetchEmployees}>Reset</Button>
                    </Col>
                </Row>
            </Form>

            <h3>Stats:</h3>
            <p>Total employees: {totalEmployees}</p>
            <p>Average years at company: {totalEmployees > 0 ? ((employees.reduce((sum, employee) => sum + employee.yearsAtCompany, 0)) / totalEmployees).toFixed(2) : 0}</p>
            <p>Longest-serving employee: {longestServing ? `${longestServing.name} (${longestServing.yearsAtCompany} yrs)` : 'N/A'}</p>
            <p className="text-danger">{errorMessage}</p>
            <ListGroup>
                {
                    totalEmployees > 0 && employees.map((employee) => (
                        <ListGroup.Item key={employee.id}>
                            <div>
                                {employee.name} - {employee.position} ({employee.department}) - {employee.yearsAtCompany} yrs
                            </div>
                        </ListGroup.Item>
                    ))
                }
            </ListGroup>
        </Container>
    )
}

export default EmployeeDashboard;
