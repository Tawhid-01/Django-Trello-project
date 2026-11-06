import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// Importing the external components correctly
import DraggableTask from '../components/DraggableTask';
import DroppableList from '../components/DroppableList';
import { 
  Kanban, LayoutGrid, Plus, Trash2, ChevronRight, 
  Archive, User, FolderPlus, LogOut
} from 'lucide-react';
import { DndContext, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const accessToken = localStorage.getItem('accessToken');
  const currentUser = localStorage.getItem('username');

  // Route protection
  useEffect(() => {
    if (!accessToken) {
      navigate('/login');
    }
  }, [accessToken, navigate]);

  const [boards, setBoards] = useState([]);
  const [activeBoard, setActiveBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [newListTitle, setNewListTitle] = useState('');
  const [newTaskTitles, setNewTaskTitles] = useState({});
  const [newTaskDescs, setNewTaskDescs] = useState({});
  const [showAddBoard, setShowAddBoard] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    if (accessToken) {
      fetchBoards(accessToken);
    }
  }, [accessToken]);

  useEffect(() => {
    if (activeBoard && accessToken) {
      fetchListsAndTasks(activeBoard.id);
    }
  }, [activeBoard]);

const fetchBoards = async (token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/boards/`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      // If the token is expired or altered, log out immediately
      if (res.status === 401) {
        handleLogout();
        return;
      }

      if (res.ok) {
        const data = await res.json();
        setBoards(data);
        if (data.length > 0) setActiveBoard(data[0]);
      }
    } catch (err) { console.error(err); }
  };

  const fetchListsAndTasks = async (boardId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/boards/${boardId}/lists/`, {
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });

      if (res.status === 401) {
        handleLogout();
        return;
      }

      if (res.ok) {
        const boardLists = await res.json();
        setLists(boardLists);
        const taskResponses = await Promise.all(boardLists.map(list => fetch(`${API_BASE_URL}/lists/${list.id}/tasks/`, { headers: { 'Authorization': `Bearer ${accessToken}` } })));
        const taskData = await Promise.all(taskResponses.map(async response => response.ok ? response.json() : []));
        setTasks(taskData.flat());
      }
    } catch (err) { console.error(err); }
  };
  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/boards/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ name: newBoardName, description: newBoardDesc, is_archived: false })
      });
      if (res.ok) {
        const createdBoard = await res.json();
        setBoards([...boards, createdBoard]);
        setActiveBoard(createdBoard);
        setNewBoardName('');
        setNewBoardDesc('');
        setShowAddBoard(false);
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteBoard = async (boardId, e) => {
    e.stopPropagation();
    try {
      const res = await fetch(`${API_BASE_URL}/boards/${boardId}/`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${accessToken}` }
      });
      if (res.ok) {
        const updatedBoards = boards.filter(b => b.id !== boardId);
        setBoards(updatedBoards);
        if (activeBoard?.id === boardId) setActiveBoard(updatedBoards[0] || null);
      }
    } catch (err) { console.error(err); }
  };

  const handleCreateList = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/boards/${activeBoard.id}/lists/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ title: newListTitle })
      });
      if (res.ok) {
        const createdList = await res.json();
        setLists([...lists, createdList]);
        setNewListTitle('');
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteList = async (listId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/lists/${listId}/`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${accessToken}` } });
      if (res.ok) {
        setLists(prev => prev.filter(item => item.id !== listId));
        setTasks(prev => prev.filter(task => task.list !== listId));
      }
    } catch (err) { console.error('Could not delete list:', err); }
  };

  const handleCreateTask = async (listId) => {
    const title = newTaskTitles[listId];
    if (!title || !title.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/lists/${listId}/tasks/`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ title: title.trim(), description: newTaskDescs[listId] || '' })
      });
      if (!res.ok) throw new Error('Task creation failed');
      const created = await res.json();
      setTasks(prev => [...prev, created]);
      setNewTaskTitles(prev => ({ ...prev, [listId]: '' }));
      setNewTaskDescs(prev => ({ ...prev, [listId]: '' }));
    } catch (err) { console.error(err); }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${accessToken}` } });
      if (res.ok) setTasks(prev => prev.filter(task => task.id !== taskId));
    } catch (err) { console.error('Could not delete task:', err); }
  };

  const handleEditTask = async (task) => {
    const title = window.prompt('Update task title:', task.title);
    if (title === null || !title.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${task.id}/`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ title: title.trim() })
      });
      if (!res.ok) throw new Error('Task update failed');
      const updated = await res.json();
      setTasks(prev => prev.map(item => item.id === updated.id ? updated : item));
    } catch (err) { console.error(err); }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over) return;
    const task = tasks.find(item => item.id === active.id);
    const targetListId = Number(over.id);
    if (!task || task.list === targetListId) return;
    try {
      const res = await fetch(`${API_BASE_URL}/tasks/${task.id}/`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${accessToken}` },
        body: JSON.stringify({ list: targetListId })
      });
      if (!res.ok) throw new Error('Could not move task');
      const updated = await res.json();
      setTasks(prev => prev.map(item => item.id === updated.id ? updated : item));
    } catch (err) { console.error(err); }
  };

  if (!accessToken) return null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800/85 backdrop-blur-xl p-4 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6 border-b border-slate-800">
            <Kanban className="w-6 h-6 text-indigo-400" />
            <h1 className="text-lg font-bold tracking-wider uppercase bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">Boardify</h1>
          </div>

          <div className="flex items-center justify-between mb-3 px-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">My Boards</span>
            <button onClick={() => setShowAddBoard(!showAddBoard)} className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-indigo-400 transition">
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>

          {showAddBoard && (
            <form onSubmit={handleCreateBoard} className="bg-slate-800/50 p-3 rounded-xl border border-slate-700/50 mb-4 space-y-2">
              <input type="text" placeholder="Board name..." value={newBoardName} onChange={e => setNewBoardName(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white focus:outline-none focus:border-indigo-500" required />
              <textarea placeholder="Description..." value={newBoardDesc} onChange={e => setNewBoardDesc(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded p-1.5 text-xs text-white h-12 focus:outline-none focus:border-indigo-500" />
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-1.5 px-3 rounded transition">Create</button>
            </form>
          )}

          <nav className="space-y-1">
            {boards.map(b => (
              <div key={b.id} onClick={() => setActiveBoard(b)} className={`group/btn w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${activeBoard?.id === b.id ? 'bg-gradient-to-r from-indigo-600/30 to-indigo-600/10 border border-indigo-500/40 text-indigo-200' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'}`}>
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <LayoutGrid className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate">{b.name}</span>
                </div>
                <button onClick={(e) => handleDeleteBoard(b.id, e)} className="opacity-0 group-hover/btn:opacity-100 p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition ml-2"><Trash2 className="w-3.5 h-3.5" /></button>
                <ChevronRight className={`w-4 h-4 opacity-40 shrink-0 ${activeBoard?.id === b.id && 'group-hover/btn:hidden block'}`} />
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/85 flex items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 ring-1 ring-slate-700 shrink-0"><User className="w-4 h-4" /></div>
            <div className="min-w-0"><p className="text-xs font-semibold text-slate-300 truncate">{currentUser || 'Workspace Owner'}</p></div>
          </div>
          <button onClick={handleLogout} className="p-1.5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-lg transition" title="Sign Out">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {activeBoard ? (
          <>
            <header className="bg-slate-900/40 border-b border-slate-800/85 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-bold tracking-tight text-white">{activeBoard.name}</h2>
                  {activeBoard.is_archived && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20"><Archive className="w-3 h-3" /> Archived Default</span>}
                </div>
                <p className="text-xs text-slate-400 mt-1">{activeBoard.description}</p>
              </div>
            </header>

            <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
              <div className="flex-1 overflow-x-auto p-6 flex gap-6 items-start">
                {lists.filter(l => l.board === activeBoard?.id).map(list => {
                  const listTasks = tasks.filter(t => t.list === list.id);
                  return (
                    <div key={list.id} className="w-80 bg-slate-900/50 border border-slate-800/85 rounded-2xl flex flex-col max-h-[80vh] shrink-0 shadow-xl backdrop-blur-sm group/list">
                      <div className="p-3.5 flex items-center justify-between border-b border-slate-800/60">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <h3 className="text-sm font-semibold tracking-wide text-slate-200 pl-1 truncate">{list.title}</h3>
                          <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-slate-400 font-mono">{listTasks.length}</span>
                        </div>
                        <button onClick={() => handleDeleteList(list.id)} className="opacity-0 group-hover/list:opacity-100 p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition ml-2"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>

                      {/* Utilizing the imported DroppableList component */}
                      <DroppableList list={list}>
                        {listTasks.map(task => (
                          /* Utilizing the imported DraggableTask component */
                          <DraggableTask key={task.id} task={task} onDelete={handleDeleteTask} onEdit={handleEditTask} />
                        ))}
                        {listTasks.length === 0 && (
                          <div className="text-center py-6 border border-dashed border-slate-800/40 rounded-xl pointer-events-none">
                            <p className="text-xs text-slate-600">Drop tasks here</p>
                          </div>
                        )}
                      </DroppableList>

                      <div className="p-3 border-t border-slate-800/60 bg-slate-900/30 rounded-b-2xl">
                        <div className="space-y-2">
                          <input type="text" placeholder="+ Add task title..." value={newTaskTitles[list.id] || ''} onChange={e => setNewTaskTitles({...newTaskTitles, [list.id]: e.target.value})} onKeyDown={e => { if (e.key === 'Enter') handleCreateTask(list.id); }} className="w-full bg-slate-950/80 text-xs border border-slate-800 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder-slate-600" />
                          {newTaskTitles[list.id]?.trim() && (
                            <div className="flex gap-2">
                              <input type="text" placeholder="Add description..." value={newTaskDescs[list.id] || ''} onChange={e => setNewTaskDescs({...newTaskDescs, [list.id]: e.target.value})} className="w-full bg-slate-950/80 text-[11px] border border-slate-800 rounded-lg px-2.5 py-1 text-slate-300 focus:outline-none focus:border-indigo-500" />
                              <button onClick={() => handleCreateTask(list.id)} className="bg-indigo-600 hover:bg-indigo-500 px-2.5 rounded-lg text-white font-semibold text-xs transition">Save</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                <form onSubmit={handleCreateList} className="w-80 bg-slate-900/20 border border-dashed border-slate-800/80 rounded-2xl p-4 shrink-0 hover:border-slate-700/60 transition">
                  <div className="flex flex-col gap-3">
                    <input type="text" placeholder="New list title..." value={newListTitle} onChange={e => setNewListTitle(e.target.value)} className="bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 placeholder-slate-500" required />
                    <button type="submit" className="flex items-center justify-center gap-2 w-full bg-slate-800 hover:bg-slate-700 border border-slate-700/40 text-slate-200 hover:text-white font-medium text-xs py-2 px-4 rounded-xl transition"><Plus className="w-3.5 h-3.5" /> Add Another List</button>
                  </div>
                </form>
              </div>
            </DndContext>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-2">
            <LayoutGrid className="w-8 h-8 text-slate-700 animate-pulse" />
            <p className="text-sm">No active workspace boards found. Create one on the left!</p>
          </div>
        )}
      </main>
    </div>
  );
}