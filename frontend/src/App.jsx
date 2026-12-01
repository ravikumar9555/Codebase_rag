import { useEffect, useMemo, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatHeader } from './components/ChatHeader';
import { ChatWindow } from './components/ChatWindow';
import { ChatComposer } from './components/ChatComposer';
import { RepositoryModal } from './components/RepositoryModal';
import { useChatHistory } from './hooks/useChatHistory';
import { api } from './lib/api';

export default function App() {
  const history = useChatHistory();
  const [repos, setRepos] = useState([]);
  const [repoId, setRepoId] = useState('');
  const [active, setActive] = useState(null);
  const [modal, setModal] = useState(false);
  const [indexing, setIndexing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sidebar, setSidebar] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const conversation = history.items.find(
    (item) => item.id === active && item.repoId === repoId
  );
  const repo = useMemo(
    () => repos.find((item) => item.id === repoId),
    [repos, repoId]
  );

  useEffect(() => {
    api
      .repositories()
      .then((items) => {
        setRepos(items);
        if (items.length) {
          console.log('Setting repoId to', items);
          setRepoId(items[0].id);
          const existing = history.items.find(
            (chat) => chat.repoId === items[0].id
          );
          if (existing) setActive(existing.id);
        }
      })
      .catch((e) => setError(`Backend connection: ${e.message}`));
  }, []);

  function selectRepository(id) {
    setRepoId(id);
    const existing = history.items.find((chat) => chat.repoId === id);
    if (existing) setActive(existing.id);
    else {
      const created = history.create(id);
      setActive(created.id);
    }
    setError('');
  }

  function newChat() {
    if (!repoId) {
      setModal(true);
      return;
    }
    const created = history.create(repoId);
    setActive(created.id);
    setError('');
  }

  function chooseChat(id) {
    const selected = history.items.find((item) => item.id === id);
    if (selected) {
      setActive(id);
      setRepoId(selected.repoId);
      setError('');
    }
  }

  async function addRepo(url, branch) {
    setIndexing(true);
    setError('');
    setNotice(
      'Cloning repository and generating embeddings. This can take a while...'
    );
    try {
      const added = await api.addRepository(url, branch);
      setRepos((items) => [
        added,
        ...items.filter((item) => item.id !== added.id),
      ]);
      setRepoId(added.id);
      setModal(false);
      setNotice(
        `Indexed ${added.owner}/${added.name}: ${added.file_count} files, ${added.chunk_count} chunks.`
      );
      const created = history.create(added.id);
      setActive(created.id);
    } catch (e) {
      setError(e.message || 'Indexing failed');
    } finally {
      setIndexing(false);
    }
  }

  async function send(question) {
    if (!repoId || busy) return;
    let chat = history.items.find(
      (item) => item.id === active && item.repoId === repoId
    );
    if (!chat) {
      chat = history.create(repoId);
      setActive(chat.id);
    }
    const chatId = chat.id;
    const userMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    };
    const waitingId = crypto.randomUUID();
    history.add(chatId, userMessage);
    history.add(chatId, {
      id: waitingId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
      loading: true,
    });
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const result = await api.chat(repoId, question);
      history.patch(chatId, waitingId, {
        content: result.answer,
        sources: result.sources,
        loading: false,
      });
    } catch (e) {
      history.patch(chatId, waitingId, {
        content: e.message || 'Request failed',
        loading: false,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-app-base text-zinc-100">
      {sidebar && (
        <Sidebar
          items={history.items}
          repos={repos}
          active={active}
          repoId={repoId}
          onChat={chooseChat}
          onNew={newChat}
          onRepo={selectRepository}
          onAdd={() => setModal(true)}
          onRemove={history.remove}
        />
      )}
      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          repo={repo}
          open={sidebar}
          toggle={() => setSidebar((value) => !value)}
        />
        {(error || notice) && (
          <div
            className={`mx-4 mt-3 rounded-xl border px-3 py-2 text-xs ${error ? 'border-red-500/30 bg-red-500/10 text-red-200' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'}`}
          >
            {error || notice}
            <button
              onClick={() => {
                setError('');
                setNotice('');
              }}
              className="float-right"
            >
              ×
            </button>
          </div>
        )}
        <ChatWindow
          messages={conversation?.messages || []}
          repo={repo}
          onPrompt={send}
        />
        <ChatComposer disabled={!repoId} busy={busy} onSend={send} />
      </main>
      <RepositoryModal
        open={modal}
        busy={indexing}
        close={() => setModal(false)}
        submit={addRepo}
      />
    </div>
  );
}
