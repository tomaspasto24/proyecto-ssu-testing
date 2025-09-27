SAMPLE_SEGMENT_DATA = {
    "name": "Test Segment",
    "description": "Segment for testing purposes"
}

SAMPLE_SEGMENT_UPDATE_DATA = {
    "name": "Updated Test Segment",
    "description": "Updated segment description"
}

SAMPLE_GAME_GROUP_DATA = {
    "name": "Test Game Group",
    "description": "Game group for testing purposes"
}

SAMPLE_GAME_GROUP_UPDATE_DATA = {
    "name": "Updated Test Game Group", 
    "description": "Updated game group description"
}

SAMPLE_NOTIFICATION_DATA = {
    "name": "Test Notification",
    "description": "Notification for testing purposes",
    "message": "This is a test notification message"
}

SAMPLE_NOTIFICATION_UPDATE_DATA = {
    "name": "Updated Test Notification",
    "description": "Updated notification description",
    "message": "This is an updated test notification message"
}

INVALID_DATA_EMPTY = {}
INVALID_DATA_MISSING_NAME = {"description": "Missing name field"}
INVALID_DATA_NULL_VALUES = {"name": None, "description": None}
INVALID_DATA_EMPTY_STRINGS = {"name": "", "description": ""}

MALICIOUS_SQL_DATA = {
    "name": "'; DROP TABLE segments; --",
    "description": "SQL injection attempt"
}

MALICIOUS_XSS_DATA = {
    "name": "<script>alert('xss')</script>",
    "description": "XSS attempt"
}

UNICODE_DATA = {
    "name": "Test ñáéíóú 中文 🚀",
    "description": "Unicode characters test"
}

LARGE_DATA = {
    "name": "x" * 1000,
    "description": "y" * 10000
}
