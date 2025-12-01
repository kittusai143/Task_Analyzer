import { useState } from "react";
import { Container, Card, Form, Button, Row, Col } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css"

function App() {
  const [tasks, setTasks] = useState([]);
  const [singleTask, setSingleTask] = useState({
    title: "",
    due_date: "",
    estimated_hours: "",
    importance: "",
    dependencies: "",
  });

  const [bulkJSON, setBulkJSON] = useState("");
  const [strategy, setStrategy] = useState("smart");
  const [output, setOutput] = useState([]);

  const BASE_URL = "http://localhost:8000/api/tasks";

  const handleChange = (e) => {
    setSingleTask({ ...singleTask, [e.target.name]: e.target.value });
  };

  const addTask = () => {
    const depList = singleTask.dependencies
      ? singleTask.dependencies.split(",").map((x) => Number(x.trim()))
      : [];

    const newTask = {
      title: singleTask.title,
      due_date: singleTask.due_date,
      estimated_hours: Number(singleTask.estimated_hours),
      importance: Number(singleTask.importance),
      dependencies: depList,
    };

    setTasks([...tasks, newTask]);
    alert("Task Added!");

    setSingleTask({
      title: "",
      due_date: "",
      estimated_hours: "",
      importance: "",
      dependencies: "",
    });
  };

  const analyzeTasks = async () => {
    let finalTasks = bulkJSON ? JSON.parse(bulkJSON) : tasks;

    const response = await fetch(`${BASE_URL}/analyze/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(finalTasks),
    });

    const data = await response.json();
    let sorted = [...data];

    if (strategy === "fast") {
      sorted.sort((a, b) => a.estimated_hours - b.estimated_hours);
    } else if (strategy === "impact") {
      sorted.sort((a, b) => b.importance - a.importance);
    } else if (strategy === "deadline") {
      sorted.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    }

    setOutput(sorted);
  };

  return (
    <Container className="py-4">
      <h2 className="text-center mb-4">Smart Task Analyzer</h2>

      {/* ADD TASK */}
      <Card className="p-3 mb-4 shadow-sm">
        <Card.Title>Add Task</Card.Title>

        <Form>
          <Form.Group className="mb-3">
            <Form.Control
              name="title"
              placeholder="Task Title"
              value={singleTask.title}
              onChange={handleChange}
            />
          </Form.Group>

          <Row>
            <Col>
              <Form.Group className="mb-3">
                <Form.Control
                  type="date"
                  name="due_date"
                  value={singleTask.due_date}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>

            <Col>
              <Form.Group className="mb-3">
                <Form.Control
                  type="number"
                  name="estimated_hours"
                  placeholder="Estimated Hours"
                  value={singleTask.estimated_hours}
                  onChange={handleChange}
                />
              </Form.Group>
            </Col>
          </Row>

          <Form.Group className="mb-3">
            <Form.Control
              type="number"
              name="importance"
              placeholder="Importance (1-10)"
              value={singleTask.importance}
              onChange={handleChange}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Control
              name="dependencies"
              placeholder="Dependencies (comma separated IDs)"
              value={singleTask.dependencies}
              onChange={handleChange}
            />
          </Form.Group>

          <Button variant="primary" onClick={addTask}>
            Add Task
          </Button>
        </Form>
      </Card>

      {/* BULK INPUT */}
      <Card className="p-3 mb-4 shadow-sm">
        <Card.Title>Bulk JSON Input</Card.Title>
        <Form.Control
          as="textarea"
          rows={5}
          placeholder="Paste JSON array here"
          value={bulkJSON}
          onChange={(e) => setBulkJSON(e.target.value)}
        />
      </Card>

      {/* STRATEGY */}
      <Card className="p-3 mb-4 shadow-sm">
        <Card.Title>Sorting Strategy</Card.Title>
        <Form.Select
          value={strategy}
          onChange={(e) => setStrategy(e.target.value)}
        >
          <option value="smart">Smart Balance</option>
          <option value="fast">Fastest Wins (Low Effort)</option>
          <option value="impact">High Impact First</option>
          <option value="deadline">Deadline Driven</option>
        </Form.Select>
      </Card>

      <Button className="w-100 mb-4" size="lg" onClick={analyzeTasks}>
        Analyze Tasks
      </Button>

      {/* RESULTS */}
      <h3>Results</h3>
      {output.map((task, index) => (
        <Card key={index} className="p-3 mb-3 shadow-sm border-primary">
          <h4>{task.title}</h4>
          <p><b>Score:</b> {task.score}</p>
          <p><b>Due Date:</b> {task.due_date}</p>
          <p><b>Importance:</b> {task.importance}</p>
          <p><b>Hours:</b> {task.estimated_hours}</p>
          <p><b>Explanation:</b> {task.explanation}</p>
        </Card>
      ))}
    </Container>
  );
}

export default App;
