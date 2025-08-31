import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { BiTrashAlt,BiEditAlt } from "react-icons/bi";
const STORAGE_KEY = "todo_app_items_v4";

export default function App() {
  const [todos, setTodos] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  function addTodo() {
    if (input.trim() === "") return;
    if (editingId !== null) {
      setTodos(
        todos.map((t) => (t.id === editingId ? { ...t, text: input } : t))
      );
      setEditingId(null);
    } else {
      setTodos([...todos, { id: Date.now(), text: input }]);
    }
    setInput("");
  }

  function editTodo(id) {
    const t = todos.find((t) => t.id === id);
    setInput(t.text);
    setEditingId(id);
  }
  function deleteTodo(id) {
    setTodos(todos.filter((t) => t.id !== id));
  }

  function handleDragEnd(result) {
    if (!result.destination) return;
    const items = [...todos];
    const [reordered] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reordered);
    setTodos(items);
  }

  return (
    <div className="min-h-screen w-full p-6 bg-gradient-to-tr from-[#26af6b] to-[#6fe60d] flex flex-col items-center">
      <h1 className="text-5xl font-extrabold text-white mb-8">Todo App</h1>
      <div className="w-full h-full max-w-6xl bg-white/5 backdrop-blur-lg rounded-3xl p-8 shadow-xl grid md:grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="md:col-span-1 flex flex-col">
          <h2 className="text-white text-2xl font-semibold mb-4">Add / Edit</h2>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full p-3 rounded-lg bg-white/75 text-white mb-4 focus:outline-none break-words"
            placeholder="add your work todo..."
          />
          <button
            onClick={addTodo}
            className="w-full py-3 bg-green-700 hover:bg-green-800 text-white font-bold rounded-lg border-none outline-none"
          >
            {editingId !== null ? "Edit" : "Add"}
          </button>
        </div>

        {/* Todo List Panel */}
        <div className="md:col-span-2 flex flex-col h-full">
          <h2 className="text-white text-2xl font-semibold mb-4">Todo List</h2>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="todos">
              {(provided) => (
                <div
                  className="flex-1 overflow-auto"
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                >
                  <AnimatePresence>
                    {todos.map((todo, index) => (
                      <Draggable
                        key={todo.id}
                        draggableId={String(todo.id)}
                        index={index}
                      >
                        {(provided) => (
                          <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className="flex justify-between items-start p-4 mb-3 bg-white/10 rounded-xl shadow-sm break-words"
                          >
                            <span className="text-white text-lg break-words">
                              {todo.text}
                            </span>
                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => editTodo(todo.id)}
                                className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                              >
                                <BiEditAlt />
                              </button>
                              <button
                                onClick={() => deleteTodo(todo.id)}
                                className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                              >
                                <BiTrashAlt />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </Draggable>
                    ))}
                  </AnimatePresence>
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      </div>
    </div>
  );
}
