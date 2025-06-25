from fastapi import HTTPException, status


class AppException(Exception):
    """Base class for all exceptions in the application."""

    # --- AUTH / USERS ---

    @staticmethod
    def user_not_found_exception():
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found."
        )

    @staticmethod
    def invalid_credentials_exception():
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password."
        )

    @staticmethod
    def unauthorized_exception():
        return HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="You must be logged in to perform this action."
        )

    @staticmethod
    def forbidden_exception():
        return HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to perform this action."
        )

    @staticmethod
    def email_already_exists_exception():
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Username already exists. Please choose a different username."
        )
    
    @staticmethod
    def username_already_exists_exception():
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This username is already taken."
        )


    @staticmethod
    def invalid_update_payload_exception():
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid fields provided for update."
        )

    # --- JOBS / FAVORITES ---

    @staticmethod
    def job_not_found_exception():
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Job not found or has been removed."
        )

    @staticmethod
    def already_saved_exception():
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This job is already in your favorites."
        )

    @staticmethod
    def job_not_saved_exception():
        return HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This job is not in your favorites."
        )

    # --- INPUT VALIDATION ---

    @staticmethod
    def invalid_id_exception():
        return HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Invalid ID format."
        )

    @staticmethod
    def invalid_request_exception(message: str = "Invalid request."):
        return HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )

    # --- GENERIC ---

    @staticmethod
    def conflict_exception(message: str = "Conflict occurred."):
        return HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=message
        )

    @staticmethod
    def generic_exception(message: str = "An unexpected error occurred."):
        return HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=message
        )
