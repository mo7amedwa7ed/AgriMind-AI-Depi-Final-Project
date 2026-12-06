# AgriMind AI - React + FastAPI

See the repository root `README.md` for complete setup and architecture documentation.

**Backend**

```powershell
cd backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

**Frontend**

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

The frontend proxies `/api` to `http://localhost:8000`. Set `VITE_API_URL` to override the API base URL.
