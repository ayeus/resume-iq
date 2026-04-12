from fastapi import HTTPException, status


class AppException(HTTPException):
    def __init__(self, message: str, code: str, status_code: int = status.HTTP_400_BAD_REQUEST):
        self.message = message
        self.code = code
        super().__init__(
            status_code=status_code,
            detail={
                "success": False,
                "message": message,
                "code": code,
            },
        )


def success_response(data):
    return {"success": True, "data": data}
