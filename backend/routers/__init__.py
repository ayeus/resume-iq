from routers.analysis import router as analysis_router
from routers.auth import router as auth_router
from routers.jd import router as jd_router
from routers.resume import router as resume_router
from routers.user import router as user_router

__all__ = ["auth_router", "resume_router", "analysis_router", "jd_router", "user_router"]
