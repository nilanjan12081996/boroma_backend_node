/**
 * OpenAPI 3.0.3 Specification for Boroma Fleet & Vehicle Management Backend API
 */

const swaggerDocument = {
  "openapi": "3.0.3",
  "info": {
    "title": "Boroma Fleet & Vehicle Management API",
    "version": "1.0.0",
    "description": "## Boroma Vehicle Management Backend API Documentation\n\nThis API powers the vehicle fleet, category management, vehicle-to-category mapping, and vehicle gallery image uploads for Boroma.\n\n### 🔑 Authentication Guide\nMost endpoints in this API require authentication and authorization:\n1. All protected endpoints require a JWT Bearer Token in the HTTP request header:\n   `Authorization: Bearer <YOUR_JWT_TOKEN>`\n2. The user role inside the token MUST be **SUPERADMIN** (`role: \"SUPERADMIN\"`).\n3. **Frontend Testing Helper**: If you do not have a login endpoint token yet, you can instantly generate a valid 30-day SUPERADMIN test token using the **Admin -> POST /api/admin/generate-token** endpoint!\n4. Click the green **Authorize 🔓** button at the top right of this page and enter:\n   `Bearer <token>` or just `<token>` to authorize all requests directly in Swagger!\n\n### 🖼️ Media & Uploads\nUploaded images are stored on the server under `/uploads`. The full URL can be formed as:\n`http://<HOST>:<PORT>/uploads/<filename>` (e.g. `http://localhost:5000/uploads/1740000000000-image.png`).\n",
    "contact": {
      "name": "Boroma Engineering Team",
      "email": "admin@boroma.com"
    }
  },
  "servers": [
    {
      "url": "http://localhost:5000",
      
      "description": "Local Development Server"
    },
    {
      "url": "/",
      "description": "Current Host Server"
    }
  ],
  "tags": [
    {
      "name": "Admin & Auth",
      "description": "Admin user listings and JWT token generator for testing"
    },
    {
      "name": "Category",
      "description": "Vehicle category management (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Info",
      "description": "Vehicle fleet registration, specifications, and complete master details"
    },
    {
      "name": "Company",
      "description": "Company management (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Image",
      "description": "Vehicle image gallery uploads (multipart/form-data), single/bulk images, deletion & status"
    },
    {
      "name": "Category Vehicle Map",
      "description": "Mapping vehicles to single or multiple categories, and master listing with relations"
    },
    {
      "name": "Company Car Map",
      "description": "Mapping vehicles to companies (Create, Read, Delete, Toggle Status, List by Company)"
    },
    {
      "name": "Vehicle Permit",
      "description": "Vehicle permit document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Pollution",
      "description": "Vehicle pollution certificate document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Tax",
      "description": "Vehicle road tax token document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Fitness",
      "description": "Vehicle fitness certificate document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Driver",
      "description": "Driver management (Registration, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Driver Details",
      "description": "Driver KYC documents (Licence, Aadhar Card) upload, single/all fetch, toggle status and delete"
    },
    {
      "name": "Vehicle RC",
      "description": "Vehicle Registration Certificate (RC) document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Vehicle Insurance",
      "description": "Vehicle Insurance Certificate document management (Upload, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Company Operator",
      "description": "Company operator admin management (Create, Read, Update, Delete, Toggle Status & Approval)"
    },
    {
      "name": "Booking",
      "description": "Vehicle booking management with unified Guest creation and management"
    },
    {
      "name": "Booking Assign Transport",
      "description": "Assigning available transports/vehicles to bookings by authorized Admins"
    },
    {
      "name": "Driver Assign",
      "description": "Driver assignment to bookings and assigned transports (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Company Reserve Cars",
      "description": "Reserve vehicles for companies with opening/closing times (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Replace Car",
      "description": "Temporarily assign replacement vehicles for fixed company reserved cars (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Company Booking Rates",
      "description": "Rate configurations linked to fixed bookings / company reserved cars (Create, Read, Update, Delete, Toggle Status)"
    },
    {
      "name": "Company Booking Month Rates",
      "description": "Monthly rate breakdowns linked to fixed bookings / company reserved cars (Create, Read, Update, Delete, Toggle Status)"
    }
  ],
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
        "description": "Enter your JWT token with role 'SUPERADMIN'. Example: Bearer eyJhbGciOi..."
      }
    },
    "schemas": {
      "StandardSuccessResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string",
            "example": "Operation completed successfully"
          }
        }
      },
      "StandardErrorResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": false
          },
          "message": {
            "type": "string",
            "example": "Error message describing what went wrong"
          },
          "error": {
            "type": "string",
            "example": "Detailed error message (if available)"
          }
        }
      },
      "Category": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "category_name": {
            "type": "string",
            "example": "SUV"
          },
          "short_name": {
            "type": "string",
            "example": "suv"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          }
        }
      },
      "CreateCategoryPayload": {
        "type": "object",
        "required": [
          "category_name",
          "short_name"
        ],
        "properties": {
          "category_name": {
            "type": "string",
            "example": "SUV",
            "description": "Display name of category"
          },
          "short_name": {
            "type": "string",
            "example": "suv",
            "description": "URL slug or identifier"
          }
        }
      },
      "UpdateCategoryPayload": {
        "type": "object",
        "required": [
          "category_name",
          "short_name"
        ],
        "properties": {
          "category_name": {
            "type": "string",
            "example": "Luxury SUV"
          },
          "short_name": {
            "type": "string",
            "example": "lux-suv"
          }
        }
      },
      "Company": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "company_name": {
            "type": "string",
            "example": "Tata Motors Ltd"
          },
          "company_email": {
            "type": "string",
            "format": "email",
            "example": "contact@tatamotors.com"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive (Default: 1)"
          }
        }
      },
      "CreateCompanyPayload": {
        "type": "object",
        "required": [
          "company_name",
          "company_email"
        ],
        "properties": {
          "company_name": {
            "type": "string",
            "example": "Tata Motors Ltd",
            "description": "Name of the company"
          },
          "company_email": {
            "type": "string",
            "format": "email",
            "example": "contact@tatamotors.com",
            "description": "Unique email of the company"
          }
        }
      },
      "UpdateCompanyPayload": {
        "type": "object",
        "properties": {
          "company_name": {
            "type": "string",
            "example": "Tata Motors Updated Ltd",
            "description": "Updated company name"
          },
          "company_email": {
            "type": "string",
            "format": "email",
            "example": "updated@tatamotors.com",
            "description": "Updated company email"
          }
        }
      },
      "VehicleInfo": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehicle_no": {
            "type": "string",
            "example": "WB02AK1234"
          },
          "no_of_seat": {
            "type": "integer",
            "example": 5
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          }
        }
      },
      "CreateVehicleInfoPayload": {
        "type": "object",
        "required": [
          "vehicle_no"
        ],
        "properties": {
          "vehicle_no": {
            "type": "string",
            "example": "WB02AK1234",
            "description": "Unique registration plate number"
          },
          "no_of_seat": {
            "type": "integer",
            "example": 5,
            "description": "Seating capacity of vehicle"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive (Default: 1)"
          }
        }
      },
      "UpdateVehicleInfoPayload": {
        "type": "object",
        "properties": {
          "vehicle_no": {
            "type": "string",
            "example": "WB02AK9999"
          },
          "no_of_seat": {
            "type": "integer",
            "example": 7
          },
          "status": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "VehicleImage": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehicle_id": {
            "type": "integer",
            "example": 1
          },
          "image": {
            "type": "string",
            "example": "1740000000000-car.png"
          },
          "status": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "CategoryVehicleMap": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehicle_id": {
            "type": "integer",
            "example": 1
          },
          "category_id": {
            "type": "integer",
            "example": 2
          },
          "status": {
            "type": "integer",
            "example": 1
          },
          "category": {
            "$ref": "#/components/schemas/Category"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          }
        }
      },
      "CreateCategoryVehicleMapPayload": {
        "type": "object",
        "required": [
          "vehicle_id",
          "category_id"
        ],
        "properties": {
          "vehicle_id": {
            "type": "integer",
            "example": 1,
            "description": "ID of the vehicle to map"
          },
          "category_id": {
            "oneOf": [
              {
                "type": "array",
                "items": {
                  "type": "integer"
                },
                "example": [
                  1,
                  2,
                  3
                ],
                "description": "Array of category IDs"
              },
              {
                "type": "string",
                "example": "1,2,3",
                "description": "Comma separated category IDs"
              },
              {
                "type": "integer",
                "example": 1,
                "description": "Single category ID"
              }
            ]
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "Status of mapping (1: Active, 0: Inactive)"
          },
          "replace": {
            "type": "boolean",
            "example": false,
            "description": "If true, clears previous category mappings for this vehicle and replaces with the provided ones."
          }
        }
      },
      "RemoveCategoryFromVehiclePayload": {
        "type": "object",
        "properties": {
          "category_id": {
            "oneOf": [
              {
                "type": "integer",
                "example": 2
              },
              {
                "type": "array",
                "items": {
                  "type": "integer"
                },
                "example": [
                  2,
                  3
                ]
              }
            ],
            "description": "Category ID(s) to remove from vehicle. If left empty, all category mappings for this vehicle are removed."
          }
        }
      },
      "CompanyCarMap": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "company_id": {
            "type": "integer",
            "example": 1
          },
          "vehicle_id": {
            "type": "integer",
            "example": 2
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "company": {
            "$ref": "#/components/schemas/Company"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          },
          "createdAt": {
            "type": "string",
            "format": "date-time"
          },
          "updatedAt": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "CreateCompanyCarMapPayload": {
        "type": "object",
        "required": [
          "company_id"
        ],
        "properties": {
          "company_id": {
            "type": "integer",
            "example": 1,
            "description": "ID of the company to map vehicles to"
          },
          "vehicle_id": {
            "type": "integer",
            "example": 2,
            "description": "Single vehicle ID (used when mapping one vehicle)"
          },
          "vehicle_ids": {
            "oneOf": [
              {
                "type": "array",
                "items": {
                  "type": "integer"
                },
                "example": [
                  1,
                  2,
                  3
                ],
                "description": "Array of vehicle IDs"
              },
              {
                "type": "string",
                "example": "1,2,3",
                "description": "Comma-separated vehicle IDs"
              }
            ],
            "description": "Multiple vehicle IDs to map to the company"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "Status of mapping (1: Active, 0: Inactive)"
          },
          "replace": {
            "type": "boolean",
            "example": false,
            "description": "If true, clears previous mappings for this company before creating new ones"
          }
        }
      },
      "VehicleFullDetails": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehicle_no": {
            "type": "string",
            "example": "WB02AK1234"
          },
          "no_of_seat": {
            "type": "integer",
            "example": 5
          },
          "status": {
            "type": "integer",
            "example": 1
          },
          "total_categories": {
            "type": "integer",
            "example": 2
          },
          "categories": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer",
                  "example": 1
                },
                "category_name": {
                  "type": "string",
                  "example": "SUV"
                },
                "short_name": {
                  "type": "string",
                  "example": "suv"
                },
                "status": {
                  "type": "integer",
                  "example": 1
                },
                "mapping_id": {
                  "type": "integer",
                  "example": 10
                },
                "map_status": {
                  "type": "integer",
                  "example": 1
                }
              }
            }
          },
          "total_images": {
            "type": "integer",
            "example": 2
          },
          "images": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer",
                  "example": 5
                },
                "image": {
                  "type": "string",
                  "example": "1740000000000-front.png"
                },
                "image_url": {
                  "type": "string",
                  "example": "http://localhost:5000/uploads/1740000000000-front.png"
                },
                "status": {
                  "type": "integer",
                  "example": 1
                }
              }
            }
          }
        }
      },
      "Admin": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "full_name": {
            "type": "string",
            "example": "John Doe"
          },
          "email": {
            "type": "string",
            "example": "admin@boroma.com"
          },
          "role_id": {
            "type": "integer",
            "example": 1
          },
          "mobile": {
            "type": "string",
            "example": "9876543210"
          },
          "avatar": {
            "type": "string",
            "example": "avatar.jpg"
          },
          "status_id": {
            "type": "integer",
            "example": 1
          },
          "is_active": {
            "type": "integer",
            "example": 1
          },
          "otp_verified": {
            "type": "integer",
            "example": 1
          },
          "is_verified": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "VehiclePermit": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "1740000000000-permit.pdf"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2027-12-31"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "vehicle": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "vehicle_no": {
                "type": "string",
                "example": "KA-01-AB-1234"
              },
              "no_of_seat": {
                "type": "integer",
                "example": 5
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "VehiclePollution": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "1740000000000-pollution.pdf"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2027-12-31"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "vehicle": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "vehicle_no": {
                "type": "string",
                "example": "WB02AK1234"
              },
              "no_of_seat": {
                "type": "integer",
                "example": 5
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "VehicleTax": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "1740000000000-tax.pdf"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2027-12-31"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-30T08:00:00.000Z"
          },
          "vehicle": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "vehicle_no": {
                "type": "string",
                "example": "WB02AK1234"
              },
              "no_of_seat": {
                "type": "integer",
                "example": 5
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "VehicleFitness": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "1740000000000-fitness.pdf"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2027-12-31"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-31T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-10-31T08:00:00.000Z"
          },
          "vehicle": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "vehicle_no": {
                "type": "string",
                "example": "KA-01-AB-1234"
              },
              "no_of_seat": {
                "type": "integer",
                "example": 5
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "Driver": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "driver_name": {
            "type": "string",
            "example": "Rajesh Kumar"
          },
          "driver_phone": {
            "type": "string",
            "example": "9876543210"
          },
          "driver_email": {
            "type": "string",
            "example": "rajesh@boroma.com"
          },
          "status": {
            "type": "integer",
            "example": 0,
            "description": "0 for Inactive/Pending, 1 for Active"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-11-02T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-11-02T08:00:00.000Z"
          },
          "profile_img": {
            "type": "string",
            "nullable": true,
            "example": "driver-profile-1740000000000.png",
            "description": "Profile image filename or URL"
          }
        }
      },
      "CreateDriverPayload": {
        "type": "object",
        "required": [
          "driver_name",
          "driver_phone"
        ],
        "properties": {
          "driver_name": {
            "type": "string",
            "example": "Rajesh Kumar",
            "description": "Driver full name"
          },
          "driver_phone": {
            "type": "string",
            "example": "9876543210",
            "description": "Unique mobile phone number"
          },
          "driver_email": {
            "type": "string",
            "example": "rajesh@boroma.com",
            "description": "Optional unique email"
          },
          "password": {
            "type": "string",
            "example": "Pass@123",
            "description": "Optional: If omitted, a random 8-character password with upper, lower, numbers, and special chars (@#$!%*?&) will be auto-generated"
          },
          "profile_img": {
            "type": "string",
            "example": "driver-profile.png",
            "description": "Profile image filename, URL, or uploaded via multipart/form-data"
          }
        }
      },
      "UpdateDriverPayload": {
        "type": "object",
        "properties": {
          "driver_name": {
            "type": "string",
            "example": "Rajesh Kumar"
          },
          "driver_phone": {
            "type": "string",
            "example": "9876543210"
          },
          "driver_email": {
            "type": "string",
            "example": "rajesh.updated@boroma.com"
          },
          "password": {
            "type": "string",
            "example": "NewSecret@123"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "profile_img": {
            "type": "string",
            "example": "driver-profile-new.png",
            "description": "Profile image filename, URL, or uploaded via multipart/form-data"
          }
        }
      },
      "DriverDetails": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "driver_id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "doc_type": {
            "type": "string",
            "enum": [
              "L",
              "A",
              "BK"
            ],
            "example": "L",
            "description": "'L' for Licence, 'A' for Aadhar Card, 'BK' for Bank Passbook"
          },
          "doc_url": {
            "type": "string",
            "example": "licence-file-1740000000000.pdf",
            "description": "Uploaded document filename or URL"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2030-12-31",
            "description": "Expiry date (YYYY-MM-DD), always null for Aadhar ('A')"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = active, 0 = inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "driver": {
            "$ref": "#/components/schemas/Driver"
          }
        }
      },
      "SaveDriverDetailsResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "message": {
            "type": "string",
            "example": "Driver details saved successfully"
          },
          "data": {
            "$ref": "#/components/schemas/DriverDetails"
          }
        }
      },
      "DriverDetailsListResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "count": {
            "type": "integer",
            "example": 1
          },
          "data": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/DriverDetails"
            }
          }
        }
      },
      "VehicleRC": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "rc-1740000000000.pdf",
            "description": "URL or filename of RC document"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2030-12-31",
            "description": "Expiry date (YYYY-MM-DD)"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          }
        }
      },
      "VehicleInsurance": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "vehical_id": {
            "type": "integer",
            "format": "int64",
            "example": 1
          },
          "document_url": {
            "type": "string",
            "example": "insurance-1740000000000.pdf",
            "description": "URL or filename of Insurance document"
          },
          "exp_date": {
            "type": "string",
            "format": "date",
            "example": "2028-05-15",
            "description": "Expiry date (YYYY-MM-DD)"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          }
        }
      },
      "CompanyOperator": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "full_name": {
            "type": "string",
            "example": "Rajesh Sharma"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "operator@company.com"
          },
          "mobile": {
            "type": "string",
            "example": "9876543210"
          },
          "avatar": {
            "type": "string",
            "nullable": true,
            "example": "/uploads/avatar.png"
          },
          "status_id": {
            "type": "integer",
            "nullable": true,
            "example": 1
          },
          "is_active": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive"
          },
          "is_approved": {
            "type": "integer",
            "example": 0,
            "description": "1 = Approved, 0 = Pending"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "CreateCompanyOperatorPayload": {
        "type": "object",
        "required": [
          "full_name",
          "email",
          "mobile"
        ],
        "properties": {
          "full_name": {
            "type": "string",
            "example": "Rajesh Sharma"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "operator@company.com"
          },
          "mobile": {
            "type": "string",
            "example": "9876543210"
          }
        }
      },
      "UpdateCompanyOperatorPayload": {
        "type": "object",
        "properties": {
          "full_name": {
            "type": "string",
            "example": "Rajesh Sharma Updated"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "operator.new@company.com"
          },
          "mobile": {
            "type": "string",
            "example": "9876543211"
          },
          "avatar": {
            "type": "string",
            "example": "/uploads/new-avatar.png"
          },
          "status_id": {
            "type": "integer",
            "example": 1
          },
          "is_active": {
            "type": "integer",
            "example": 1
          },
          "is_approved": {
            "type": "integer",
            "example": 1
          },
          "password": {
            "type": "string",
            "example": "NewPass@123"
          }
        }
      },
      "Guest": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "guest_name": {
            "type": "string",
            "example": "Amit Roy"
          },
          "email": {
            "type": "string",
            "format": "email",
            "nullable": true,
            "example": "amit@example.com"
          },
          "mobile": {
            "type": "string",
            "example": "9876543210"
          },
          "status": {
            "type": "integer",
            "example": 1
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          }
        }
      },
      "Booking": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "booking_id": {
            "type": "string",
            "example": "BK-445867-2372"
          },
          "guest_id": {
            "type": "integer",
            "example": 1
          },
          "date": {
            "type": "string",
            "format": "date",
            "example": "2026-11-20"
          },
          "pickup_place": {
            "type": "string",
            "nullable": true,
            "example": "Kolkata Airport"
          },
          "seat_require": {
            "type": "integer",
            "nullable": true,
            "example": 4
          },
          "vehicle_type": {
            "type": "integer",
            "nullable": true,
            "example": 23,
            "description": "Category ID for vehicle type"
          },
          "transport_type": {
            "type": "integer",
            "nullable": true,
            "example": 30,
            "description": "Category ID for transport type"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active/Confirmed, 2 = Assigned, 0 = Cancelled"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "guest": {
            "$ref": "#/components/schemas/Guest"
          },
          "transportType": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 30
              },
              "category_name": {
                "type": "string",
                "example": "CAR"
              },
              "short_name": {
                "type": "string",
                "example": "Transport_Type"
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          },
          "vehicleType": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 23
              },
              "category_name": {
                "type": "string",
                "example": "SEDAN"
              },
              "short_name": {
                "type": "string",
                "example": "Car_Type"
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "CreateBookingPayload": {
        "type": "object",
        "required": [
          "guest_name",
          "mobile",
          "date"
        ],
        "properties": {
          "guest_name": {
            "type": "string",
            "example": "Amit Roy",
            "description": "Name of the guest"
          },
          "mobile": {
            "type": "string",
            "example": "9876543210",
            "description": "Mobile number of the guest"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "amit@example.com",
            "description": "Email of the guest (optional)"
          },
          "date": {
            "type": "string",
            "format": "date",
            "example": "2026-11-20",
            "description": "Booking date (YYYY-MM-DD)"
          },
          "pickup_place": {
            "type": "string",
            "example": "Kolkata Airport",
            "description": "Pickup location"
          },
          "seat_require": {
            "type": "integer",
            "example": 4,
            "description": "Number of seats required"
          },
          "transport_type": {
            "type": "integer",
            "example": 30,
            "description": "Category ID for transport type (e.g. Bus, Car)"
          },
          "vehicle_type": {
            "type": "integer",
            "example": 23,
            "description": "Category ID for vehicle type (e.g. Sedan, SUV)"
          },
          "booking_id": {
            "type": "string",
            "example": "BK-CUSTOM-001",
            "description": "Optional booking ID (auto-generated if omitted)"
          }
        }
      },
      "UpdateBookingPayload": {
        "type": "object",
        "properties": {
          "guest_name": {
            "type": "string",
            "example": "Amit Roy (Updated)"
          },
          "mobile": {
            "type": "string",
            "example": "9876543210"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "amit.updated@example.com"
          },
          "date": {
            "type": "string",
            "format": "date",
            "example": "2026-11-25"
          },
          "pickup_place": {
            "type": "string",
            "example": "Howrah Railway Station"
          },
          "seat_require": {
            "type": "integer",
            "example": 5
          },
          "transport_type": {
            "type": "integer",
            "example": 30
          },
          "vehicle_type": {
            "type": "integer",
            "example": 23
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 2 = Assigned, 0 = Cancelled"
          },
          "booking_id": {
            "type": "string",
            "example": "BK-445867-2372"
          }
        }
      },
      "BookingAssignTransport": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "booking_id": {
            "type": "integer",
            "example": 1
          },
          "transport_id": {
            "type": "integer",
            "example": 5,
            "description": "Assigned Vehicle ID from vehicle_info table"
          },
          "transport_type": {
            "type": "string",
            "example": "SEDAN",
            "description": "Type of assigned vehicle"
          },
          "approved_by": {
            "type": "integer",
            "example": 1,
            "description": "Admin ID who approved/assigned (from JWT token)"
          },
          "approved_type": {
            "type": "string",
            "example": "SUPERADMIN",
            "description": "Role of admin who approved (from JWT token)"
          },
          "status": {
            "type": "integer",
            "example": 1
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "booking": {
            "$ref": "#/components/schemas/Booking"
          },
          "vehicle": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 5
              },
              "vehicle_no": {
                "type": "string",
                "example": "WB-01-AB-1234"
              },
              "no_of_seat": {
                "type": "integer",
                "example": 4
              },
              "status": {
                "type": "integer",
                "example": 1
              }
            }
          }
        }
      },
      "AssignTransportPayload": {
        "type": "object",
        "required": [
          "booking_id",
          "transport_id"
        ],
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 1,
            "description": "Booking ID to assign vehicle for"
          },
          "transport_id": {
            "type": "integer",
            "example": 5,
            "description": "Vehicle ID from vehicle_info table"
          },
          "transport_type": {
            "type": "string",
            "example": "SEDAN",
            "description": "Transport/Vehicle type name (optional, auto-resolved if omitted)"
          }
        }
      },
      "AvailableTransport": {
        "type": "object",
        "properties": {
          "transport_id": {
            "type": "integer",
            "example": 5
          },
          "vehicle_no": {
            "type": "string",
            "example": "WB-01-AB-1234"
          },
          "no_of_seat": {
            "type": "integer",
            "example": 4
          },
          "status": {
            "type": "integer",
            "example": 1
          },
          "transport_type": {
            "type": "string",
            "example": "CAR"
          },
          "vehicle_type": {
            "type": "string",
            "example": "SEDAN"
          },
          "categories": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "integer",
                  "example": 23
                },
                "category_name": {
                  "type": "string",
                  "example": "SEDAN"
                },
                "short_name": {
                  "type": "string",
                  "example": "Car_Type"
                }
              }
            }
          }
        }
      },
      "DriverAssign": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "booking_id": {
            "type": "integer",
            "example": 1
          },
          "assign_transport_id": {
            "type": "integer",
            "example": 1
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 for Active/Assigned, 0 for Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-11-30T08:00:00.000Z"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time",
            "example": "2026-11-30T08:00:00.000Z"
          },
          "booking": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "booking_id": {
                "type": "string",
                "example": "BKG-1730000000"
              },
              "pickup_place": {
                "type": "string",
                "example": "Airport Terminal 2"
              },
              "seat_require": {
                "type": "integer",
                "example": 4
              }
            }
          },
          "assignedTransport": {
            "type": "object",
            "properties": {
              "id": {
                "type": "integer",
                "example": 1
              },
              "booking_id": {
                "type": "integer",
                "example": 1
              },
              "transport_id": {
                "type": "integer",
                "example": 5
              },
              "transport_type": {
                "type": "string",
                "example": "SEDAN"
              },
              "vehicle": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "integer",
                    "example": 5
                  },
                  "vehicle_no": {
                    "type": "string",
                    "example": "KA-01-AB-1234"
                  },
                  "no_of_seat": {
                    "type": "integer",
                    "example": 5
                  }
                }
              }
            }
          }
        }
      },
      "CreateDriverAssignPayload": {
        "type": "object",
        "required": [
          "booking_id",
          "assign_transport_id"
        ],
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 1,
            "description": "ID of the booking"
          },
          "assign_transport_id": {
            "type": "integer",
            "example": 1,
            "description": "ID of the assigned transport"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "Status (1 = Active, 0 = Inactive)"
          }
        }
      },
      "CompanyReserveCar": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "company_id": {
            "type": "integer",
            "example": 1
          },
          "transport_id": {
            "type": "integer",
            "example": 2
          },
          "openning_time": {
            "type": "string",
            "nullable": true,
            "example": "08:00:00",
            "description": "Opening time in HH:MM:SS format"
          },
          "close_time": {
            "type": "string",
            "nullable": true,
            "example": "20:00:00",
            "description": "Closing time in HH:MM:SS format"
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-15",
            "description": "Optional reservation start date (YYYY-MM-DD)"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2027-01-01",
            "description": "Optional reservation end date (YYYY-MM-DD). Auto-deactivated after end_date passes"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "company": {
            "$ref": "#/components/schemas/Company"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          }
        }
      },
      "CreateCompanyReserveCarPayload": {
        "type": "object",
        "required": [
          "company_id",
          "transport_id"
        ],
        "properties": {
          "company_id": {
            "type": "integer",
            "example": 1,
            "description": "ID of the company"
          },
          "transport_id": {
            "type": "integer",
            "example": 2,
            "description": "ID of the vehicle (vehicle_info.id)"
          },
          "openning_time": {
            "type": "string",
            "nullable": true,
            "example": "08:00:00",
            "description": "Opening time (HH:MM or HH:MM:SS)"
          },
          "close_time": {
            "type": "string",
            "nullable": true,
            "example": "20:00:00",
            "description": "Closing time (HH:MM or HH:MM:SS)"
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-15",
            "description": "Optional reservation start date (YYYY-MM-DD). Stored as null if omitted"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2027-01-01",
            "description": "Optional reservation end date (YYYY-MM-DD). Stored as null if omitted"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive (default 1)"
          }
        }
      },
      "UpdateCompanyReserveCarPayload": {
        "type": "object",
        "properties": {
          "company_id": {
            "type": "integer",
            "example": 1
          },
          "transport_id": {
            "type": "integer",
            "example": 2
          },
          "openning_time": {
            "type": "string",
            "nullable": true,
            "example": "09:00:00"
          },
          "close_time": {
            "type": "string",
            "nullable": true,
            "example": "21:00:00"
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-15"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2027-01-01"
          },
          "status": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "ReplaceCar": {
        "type": "object",
        "properties": {
          "id": {
            "type": "integer",
            "example": 1
          },
          "company_reserve_id": {
            "type": "integer",
            "example": 3
          },
          "transport_id": {
            "type": "integer",
            "example": 7
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-13"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-18"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive"
          },
          "created_at": {
            "type": "string",
            "format": "date-time"
          },
          "updated_at": {
            "type": "string",
            "format": "date-time"
          },
          "companyReserve": {
            "$ref": "#/components/schemas/CompanyReserveCar"
          },
          "vehicle": {
            "$ref": "#/components/schemas/VehicleInfo"
          }
        }
      },
      "CreateReplaceCarPayload": {
        "type": "object",
        "required": [
          "company_reserve_id",
          "transport_id"
        ],
        "properties": {
          "company_reserve_id": {
            "type": "integer",
            "example": 3,
            "description": "ID of the fixed booking (company_reserve_cars.id)"
          },
          "transport_id": {
            "type": "integer",
            "example": 7,
            "description": "ID of the replacement vehicle (vehicle_info.id)"
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-13"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-18"
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive (default 1)"
          }
        }
      },
      "UpdateReplaceCarPayload": {
        "type": "object",
        "properties": {
          "company_reserve_id": {
            "type": "integer",
            "example": 3
          },
          "transport_id": {
            "type": "integer",
            "example": 8
          },
          "start_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-14"
          },
          "end_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "example": "2026-12-20"
          },
          "status": {
            "type": "integer",
            "example": 1
          }
        }
      },
      "CompanyBookingRate": {
        "type": "object",
        "properties": {
          "id": { "type": "integer", "example": 1 },
          "booking_id": {
            "type": "integer",
            "example": 10,
            "description": "Fixed booking ID (company_reserve_cars.id)"
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "monthly_rent": 45000, "extra_km_rate": 14, "extra_hr_rate": 150 }
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive"
          },
          "created_at": { "type": "string", "format": "date-time" },
          "updated_at": { "type": "string", "format": "date-time" },
          "companyReserve": { "$ref": "#/components/schemas/CompanyReserveCar" }
        }
      },
      "CreateCompanyBookingRatePayload": {
        "type": "object",
        "required": ["booking_id"],
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 10,
            "description": "Fixed booking ID (company_reserve_cars.id)"
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "monthly_rent": 45000, "extra_km_rate": 14, "extra_hr_rate": 150 }
          },
          "status": {
            "type": "integer",
            "enum": [0, 1],
            "example": 1,
            "description": "1 = Active, 0 = Inactive (default 1)"
          }
        }
      },
      "UpdateCompanyBookingRatePayload": {
        "type": "object",
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 10,
            "description": "Fixed booking ID (company_reserve_cars.id)"
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "monthly_rent": 48000, "extra_km_rate": 15 }
          },
          "status": {
            "type": "integer",
            "enum": [0, 1],
            "example": 1
          }
        }
      },
      "CompanyBookingMonthRate": {
        "type": "object",
        "properties": {
          "id": { "type": "integer", "example": 1 },
          "booking_id": {
            "type": "integer",
            "example": 10,
            "description": "Fixed booking ID (company_reserve_cars.id)"
          },
          "month": {
            "type": "integer",
            "minimum": 1,
            "maximum": 12,
            "example": 12
          },
          "year": {
            "type": "integer",
            "minimum": 1900,
            "maximum": 2100,
            "example": 2026
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "total_amount": 52000, "extra_km": 120, "extra_hours": 10 }
          },
          "status": {
            "type": "integer",
            "example": 1,
            "description": "1 = Active, 0 = Inactive"
          },
          "created_at": { "type": "string", "format": "date-time" },
          "updated_at": { "type": "string", "format": "date-time" },
          "companyReserve": { "$ref": "#/components/schemas/CompanyReserveCar" }
        }
      },
      "CreateCompanyBookingMonthRatePayload": {
        "type": "object",
        "required": ["booking_id", "month", "year"],
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 10,
            "description": "Fixed booking ID (company_reserve_cars.id)"
          },
          "month": {
            "type": "integer",
            "minimum": 1,
            "maximum": 12,
            "example": 12
          },
          "year": {
            "type": "integer",
            "minimum": 1900,
            "maximum": 2100,
            "example": 2026
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "total_amount": 52000, "extra_km": 120, "extra_hours": 10 }
          },
          "status": {
            "type": "integer",
            "enum": [0, 1],
            "example": 1,
            "description": "1 = Active, 0 = Inactive (default 1)"
          }
        }
      },
      "UpdateCompanyBookingMonthRatePayload": {
        "type": "object",
        "properties": {
          "booking_id": {
            "type": "integer",
            "example": 10
          },
          "month": {
            "type": "integer",
            "minimum": 1,
            "maximum": 12,
            "example": 12
          },
          "year": {
            "type": "integer",
            "minimum": 1900,
            "maximum": 2100,
            "example": 2026
          },
          "total_json": {
            "type": "object",
            "nullable": true,
            "additionalProperties": true,
            "example": { "total_amount": 54500, "extra_hours": 12 }
          },
          "status": {
            "type": "integer",
            "enum": [0, 1],
            "example": 1
          }
        }
      }
    }
  },
  "paths": {
    "/api/admin/admins": {
      "get": {
        "tags": [
          "Admin & Auth"
        ],
        "summary": "Get all admins",
        "description": "Fetch all registered admins excluding password, otp, and oauth credentials.",
        "responses": {
          "200": {
            "description": "Admins fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Admins fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Admin"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/generate-token": {
      "post": {
        "tags": [
          "Admin & Auth"
        ],
        "summary": "Generate SUPERADMIN JWT token for testing",
        "description": "Creates a signed JWT with `role: 'SUPERADMIN'` that satisfies `authCheck` and `checkRole('SUPERADMIN')` middlewares. Use this token in the Swagger Authorize button or in your frontend HTTP client.",
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "role": {
                    "type": "string",
                    "example": "SUPERADMIN",
                    "default": "SUPERADMIN"
                  },
                  "email": {
                    "type": "string",
                    "example": "admin@boroma.com",
                    "default": "admin@boroma.com"
                  },
                  "id": {
                    "type": "integer",
                    "example": 1,
                    "default": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Token generated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "SUPERADMIN test token generated successfully"
                    },
                    "token": {
                      "type": "string",
                      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    },
                    "authorization_header": {
                      "type": "string",
                      "example": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    },
                    "decoded_payload": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "email": {
                          "type": "string",
                          "example": "admin@boroma.com"
                        },
                        "role": {
                          "type": "string",
                          "example": "SUPERADMIN"
                        },
                        "expiresIn": {
                          "type": "string",
                          "example": "30 days"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Admin & Auth"
        ],
        "summary": "Generate Superadmin JWT test token via GET",
        "description": "Instant helper for frontend testing. Returns a valid 30-day JWT Bearer token with SUPERADMIN role.",
        "responses": {
          "200": {
            "description": "Test token generated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Test SUPERADMIN token generated successfully (valid for 30 days)"
                    },
                    "token": {
                      "type": "string",
                      "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    },
                    "role": {
                      "type": "string",
                      "example": "SUPERADMIN"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category/save": {
      "post": {
        "tags": [
          "Category"
        ],
        "summary": "Create a new category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCategoryPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Category created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Category created Successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Category"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Missing required fields",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "All fields Are required"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/get": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get all categories",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "List of categories fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Category"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category/get/{id}": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get category by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Category ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Category details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Category"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Category not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Category Not Found"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/update/{id}": {
      "put": {
        "tags": [
          "Category"
        ],
        "summary": "Update category by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Category ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateCategoryPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Category updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Category updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Category"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Category not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Category not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/delete/{id}": {
      "delete": {
        "tags": [
          "Category"
        ],
        "summary": "Delete category by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Category ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Category deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Category deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Category not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Category not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Category"
        ],
        "summary": "Toggle category status (Active 1 <-> Inactive 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Category ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Category status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Category status updated Successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "category_name": {
                          "type": "string",
                          "example": "SUV"
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Category not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Category not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/save": {
      "post": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Create vehicle info",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateVehicleInfoPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle info created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle info created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInfo"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Missing required vehicle_no",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle number is required"
                }
              }
            }
          },
          "409": {
            "description": "Duplicate vehicle number conflict",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle with this vehicle number already exists"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/get": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get all vehicle info list",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicles fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicles fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInfo"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get vehicle info by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInfo"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Update vehicle info",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateVehicleInfoPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle info updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle info updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInfo"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found"
                }
              }
            }
          },
          "409": {
            "description": "Vehicle number already exists on another vehicle",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle number already exists"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Delete vehicle info",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle info deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Toggle vehicle status (Active 1 <-> Inactive 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehicle_no": {
                          "type": "string",
                          "example": "WB02AK1234"
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/details": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Master Listing API: Get all vehicles with categories & images",
        "description": "Returns full listing of vehicles, populated with all mapped categories and image URLs with full domain paths. Supports searching and filtering.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Search filter on vehicle_no (partial match)",
            "example": "WB"
          },
          {
            "name": "category_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter vehicles by specific category ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle status (1: Active, 0: Inactive)",
            "example": 1
          },
          {
            "name": "vehicle_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Return single vehicle details if passed in query"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicles listing fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicles listing fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleFullDetails"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/details/{id}": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get complete details for a single vehicle by ID",
        "description": "Returns vehicle info, all mapped categories with mapping status, and full image URLs.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle details fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleFullDetails"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found with the provided vehicle_id"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/create": {
      "post": {
        "tags": [
          "Company"
        ],
        "summary": "Create a new company",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCompanyPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "company created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Company"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error - missing required fields",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company name and email is required"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - company already exists",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company already exists"
                }
              }
            }
          },
          "500": {
            "description": "Failed to create company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/get-all": {
      "get": {
        "tags": [
          "Company"
        ],
        "summary": "Get all companies",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Companies fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Companies fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Company"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Failed to fetch companies",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/get-by-id/{id}": {
      "get": {
        "tags": [
          "Company"
        ],
        "summary": "Get company by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Company ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Company"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Company is inactive",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company is not active"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Company not found"
                }
              }
            }
          },
          "500": {
            "description": "Failed to fetch company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/update/{id}": {
      "put": {
        "tags": [
          "Company"
        ],
        "summary": "Update company by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Company ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateCompanyPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Company updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Company"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Company is inactive",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company is not active"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Company not found"
                }
              }
            }
          },
          "500": {
            "description": "Failed to update company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/delete/{id}": {
      "delete": {
        "tags": [
          "Company"
        ],
        "summary": "Delete company by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Company ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Company deleted successfully"
                }
              }
            }
          },
          "400": {
            "description": "Company is inactive",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company is not active"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Company not found"
                }
              }
            }
          },
          "500": {
            "description": "Failed to delete company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company/toggle-status/{id}": {
      "put": {
        "tags": [
          "Company"
        ],
        "summary": "Toggle company status (Active 1 <-> Inactive 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Company ID to toggle status",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized (Token missing or invalid)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden (SUPERADMIN role required)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Company not found"
                }
              }
            }
          },
          "500": {
            "description": "Failed to toggle company status",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/save": {
      "post": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Upload vehicle images (Single or Multiple)",
        "description": "Uploads up to 20 images using `multipart/form-data`. You can send files under field name `images` or `image`.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehicle_id"
                ],
                "properties": {
                  "vehicle_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle these images belong to"
                  },
                  "images": {
                    "type": "array",
                    "items": {
                      "type": "string",
                      "format": "binary"
                    },
                    "description": "Select one or more image files (jpg, jpeg, png, webp)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle images created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle images created successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleImage"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Missing images or vehicle_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "At least one image is required"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found with the provided vehicle_id"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/get": {
      "get": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Get all vehicle images",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Optional vehicle_id to filter images",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle images fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle images fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleImage"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/vehicle/{vehicle_id}": {
      "get": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Get images for a specific vehicle",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Images for vehicle fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle images fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleImage"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Get single vehicle image by record ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle Image record ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle image fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle image fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleImage"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle image not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle image not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Update vehicle image record",
        "description": "Replaces image file or updates vehicle_id or status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle Image record ID",
            "example": 1
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "image": {
                    "type": "string",
                    "format": "binary",
                    "description": "Replacement image file"
                  },
                  "vehicle_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "1 for Active, 0 for Inactive"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle image updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle image updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleImage"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle image not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Delete vehicle image",
        "description": "Deletes the record from database and permanently removes the image file from server storage.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle Image ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle image deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle image deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle image not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle image not found"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-image/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Image"
        ],
        "summary": "Toggle vehicle image status (1 <-> 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle Image ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle image status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle image status updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleImage"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle image not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/save": {
      "post": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Map vehicle to single or multiple categories",
        "description": "Maps a vehicle to one or more category IDs.\n- **category_id** can be passed as:\n  - An array: `[1, 2, 3]`\n  - A comma separated string: `\"1, 2, 3\"`\n  - A single number: `1`\n- Set **replace: true** if you want to replace all existing category mappings for this vehicle.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCategoryVehicleMapPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle and categories mapped successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle and categories mapped successfully"
                    },
                    "created_count": {
                      "type": "integer",
                      "example": 2
                    },
                    "already_mapped_category_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": []
                    },
                    "missing_category_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": []
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "vehicle_id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_id": {
                            "type": "integer",
                            "example": 2
                          },
                          "status": {
                            "type": "integer",
                            "example": 1
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error (missing vehicle_id or category_id)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle or Category not found in database",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "All provided categories are already mapped to this vehicle",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": false
                    },
                    "message": {
                      "type": "string",
                      "example": "All provided categories are already mapped to this vehicle"
                    },
                    "already_mapped_category_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": [
                        1,
                        2
                      ]
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/get": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Get all category-vehicle mappings",
        "description": "Returns mappings with embedded Category and Vehicle models. Supports query filtering.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID",
            "example": 1
          },
          {
            "name": "category_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by category ID",
            "example": 2
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by mapping status (1: Active, 0: Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Category vehicle mappings fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Category vehicle mappings fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CategoryVehicleMap"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/get/{id}": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Get single mapping by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mapping fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CategoryVehicleMap"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/vehicle/{vehicle_id}": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Get all categories mapped to a specific vehicle",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Categories for vehicle fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories for vehicle fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 2
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CategoryVehicleMap"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/category/{category_id}": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Get all vehicles mapped to a specific category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "category_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Category ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicles for category fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicles for category fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 3
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CategoryVehicleMap"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/delete/{id}": {
      "delete": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Delete a single mapping by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Mapping deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/vehicle/{vehicle_id}/remove": {
      "delete": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Remove categories from a vehicle",
        "description": "Specify `category_id` in the request body to remove specific mapped categories. If request body is empty, removes ALL mapped categories from this vehicle.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/RemoveCategoryFromVehiclePayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Mappings removed successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "2 mapping(s) removed successfully"
                    },
                    "deleted_count": {
                      "type": "integer",
                      "example": 2
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Toggle mapping status (1 <-> 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mapping status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehicle_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "category_id": {
                          "type": "integer",
                          "example": 2
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/vehicle-details": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Master Listing API: All vehicles with categories and full image URLs",
        "description": "Returns all vehicles with full details. Aliased also at `/api/category-vehicle-map/details`.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Filter vehicle_no by text",
            "example": "WB"
          },
          {
            "name": "category_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by category ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1: Active, 0: Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicles listing fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicles listing fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleFullDetails"
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/vehicle-details/{vehicle_id}": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Master Details API: Single vehicle full details",
        "description": "Returns single vehicle with complete categories and image URLs. Aliased also at `/api/category-vehicle-map/details/{vehicle_id}`.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle details fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleFullDetails"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/create": {
      "post": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Create company-vehicle mapping (single or multiple vehicles)",
        "description": "Map one or multiple vehicles to a company. Provide either `vehicle_id` (single) or `vehicle_ids` (array or comma-separated string). Optionally pass `replace: true` to clear previous mappings for this company.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCompanyCarMapPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company-vehicle mappings created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company‑vehicle mappings created"
                    },
                    "created_count": {
                      "type": "integer",
                      "example": 2
                    },
                    "missing_vehicle_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": []
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyCarMap"
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error (missing company_id or vehicle_id)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "company_id is required"
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Company not found"
                }
              }
            }
          },
          "409": {
            "description": "Conflict: all provided vehicles are already mapped",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": false
                    },
                    "message": {
                      "type": "string",
                      "example": "All provided vehicles are already mapped"
                    },
                    "already_mapped_vehicle_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": [
                        1
                      ]
                    },
                    "missing_vehicle_ids": {
                      "type": "array",
                      "items": {
                        "type": "integer"
                      },
                      "example": []
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/getAll": {
      "get": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Get all company-vehicle mappings with optional filters",
        "description": "Fetches company-vehicle mappings with associated company and vehicle relations. Supports optional filtering by `company_id`, `vehicle_id`, and `status`.",
        "parameters": [
          {
            "name": "company_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by Company ID",
            "example": 1
          },
          {
            "name": "vehicle_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by Vehicle ID",
            "example": 2
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by Status (1: Active, 0: Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mappings fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mappings fetched"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyCarMap"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/available-vehicles": {
      "get": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Get all vehicles available for company registration (unmapped vehicles)",
        "description": "Returns all vehicles that are NOT currently registered/mapped to any company. Once a vehicle is mapped, it will not appear here until deleted.",
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter vehicles by status (1 = Active, 0 = Inactive)",
            "example": 1
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Search vehicle by registration number (vehicle_no)",
            "example": "WB02"
          }
        ],
        "responses": {
          "200": {
            "description": "Available vehicles fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Available vehicles for company registration fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "currently_mapped_count": {
                      "type": "integer",
                      "example": 3
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInfo"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/company/{company_id}/vehicles": {
      "get": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Get all vehicles mapped to a specific company",
        "description": "Returns all mapped vehicle records for the given company_id with vehicle details included.",
        "parameters": [
          {
            "name": "company_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Company ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicles for company fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicles for company fetched"
                    },
                    "total": {
                      "type": "integer",
                      "example": 3
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyCarMap"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/{id}": {
      "get": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Get single company-vehicle mapping by ID",
        "description": "Fetches details of a single mapping record by primary key with company and vehicle included.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mapping fetched"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyCarMap"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Mapping not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Delete company-vehicle mapping by ID",
        "description": "Permanently removes a company-vehicle mapping entry by its ID.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Mapping deleted"
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Mapping not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/{id}/status": {
      "patch": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Toggle mapping status (Active 1 <-> Inactive 0)",
        "description": "Switches the mapping status between Active (1) and Inactive (0).",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Mapping ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Mapping status toggled successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mapping status updated"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Mapping not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Mapping not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal server error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/uploadPermit": {
      "post": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Upload / Create a vehicle permit",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Create a permit record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Permit file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/permit.pdf",
                    "description": "URL or path to permit document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle permit created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permit created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePermit"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing vehical_id or invalid payload",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found with provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/getAllPermit": {
      "get": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Get all vehicle permits",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch all vehicle permits with optional filtering by vehicle ID and status. Includes vehicle info.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter permits by vehicle ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle permits fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permits fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehiclePermit"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Get all permits for a specific vehicle",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch all permits assigned to a vehicle by vehical_id.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle permits fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permits fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 2
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehiclePermit"
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "No vehicle found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Get vehicle permit by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch details of a single vehicle permit along with associated vehicle details.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Permit ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle permit fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permit fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePermit"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle permit not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Update vehicle permit",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Update permit expiry date, status, vehicle association, or upload a replacement document file.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Permit ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "New vehicle ID"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "New document file to replace existing"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "New vehicle ID"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated_permit.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle permit updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permit updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePermit"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle permit or vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Toggle vehicle permit status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Switches the permit status between Active (1) and Inactive (0).",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Permit ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle permit status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle permit status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle permit not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-permit/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Permit"
        ],
        "summary": "Delete vehicle permit",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Deletes the vehicle permit record and permanently removes any uploaded document file from disk.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Permit ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle permit deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle permit deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle permit not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle permit not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/uploadPollution": {
      "post": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Upload / Create a vehicle pollution",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Create a pollution record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Pollution document file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/pollution_cert.pdf",
                    "description": "URL or path to pollution document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle pollution created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollution created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePollution"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing vehical_id or invalid payload",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "vehical_id is required"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found with the provided vehical_id"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/getAllPollution": {
      "get": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Get all vehicle pollution records",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch all pollution records with optional filtering by vehical_id and status. Returns associated vehicle details.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "List of vehicle pollution records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollutions fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehiclePollution"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Get pollution records for a specific vehicle",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Returns all pollution records belonging to the specified vehicle ID.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle pollutions fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollutions fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehiclePollution"
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "No vehicle found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "No vehicle found with the provided vehical_id"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Get vehicle pollution by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch details of a single vehicle pollution record including vehicle details.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Pollution ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle pollution fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollution fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePollution"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle pollution not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle pollution not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Update vehicle pollution record",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Update pollution record fields. If a new document file is uploaded, the existing local file is deleted automatically.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Pollution ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated vehicle ID"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "New pollution document file to replace previous file"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Updated expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated vehicle ID"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated_pollution_cert.pdf",
                    "description": "Updated URL/path for pollution document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Updated expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle pollution updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollution updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehiclePollution"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle pollution or Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle pollution not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Toggle vehicle pollution status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Toggles the status of the vehicle pollution record between Active (1) and Inactive (0).",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Pollution ID to toggle",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle pollution status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle pollution status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle pollution not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle pollution not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-pollution/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Pollution"
        ],
        "summary": "Delete vehicle pollution record",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Permanently deletes the pollution record and removes any uploaded document file from disk.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Pollution ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle pollution deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle pollution deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle pollution not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle pollution not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/uploadTax": {
      "post": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Upload / Create a vehicle tax",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Create a tax record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Tax document file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/tax_token.pdf",
                    "description": "URL or path to tax document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle tax created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle tax created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleTax"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing vehical_id or invalid payload",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "vehical_id is required"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle not found with the provided vehical_id"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/getAllTax": {
      "get": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Get all vehicle tax records",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch all tax records with optional filtering by vehical_id and status. Returns associated vehicle details.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "List of vehicle tax records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle taxs fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleTax"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Get tax records for a specific vehicle",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Returns all tax records belonging to the specified vehicle ID.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle taxs fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle taxs fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleTax"
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "No vehicle found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "No vehicle found with the provided vehical_id"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Get vehicle tax by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Fetch details of a single vehicle tax record including vehicle details.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Tax ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle tax fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle tax fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleTax"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle tax not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle tax not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Update vehicle tax record",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Update tax record fields. If a new document file is uploaded, the existing local file is deleted automatically.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Tax ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated vehicle ID"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "New tax document file to replace previous file"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Updated expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated vehicle ID"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated_tax_token.pdf",
                    "description": "Updated URL/path for tax document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Updated expiry date (YYYY-MM-DD)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1,
                    "description": "Updated status (1 = Active, 0 = Inactive)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle tax updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle tax updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleTax"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle tax or Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle tax not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Toggle vehicle tax status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Toggles the status of the vehicle tax record between Active (1) and Inactive (0).",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Tax ID to toggle",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle tax status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle tax status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Vehicle tax not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle tax not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-tax/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Tax"
        ],
        "summary": "Delete vehicle tax record",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "description": "Permanently deletes the tax record and removes any uploaded document file from disk.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Tax ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle tax deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle tax deleted successfully"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle tax not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle tax not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-fitness/uploadFitness": {
      "post": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Upload / Create a vehicle fitness record",
        "description": "Create a fitness record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Fitness certificate file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/fitness.pdf",
                    "description": "URL or path to fitness document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2027-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle fitness created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleFitness"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing vehical_id or invalid payload",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found with provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/getAllFitness": {
      "get": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Get all vehicle fitness records",
        "description": "Fetch all vehicle fitness records with optional filtering by vehicle ID and status. Includes vehicle info.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter fitness records by vehicle ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fitness records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleFitness"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Get all fitness records for a specific vehicle",
        "description": "Fetch all fitness records assigned to a vehicle by vehical_id.",
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fitness records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 2
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleFitness"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "No vehicle found with the provided vehical_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Get vehicle fitness by ID",
        "description": "Fetch details of a single vehicle fitness record along with associated vehicle details.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Fitness Record ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fitness fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleFitness"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle fitness record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Update vehicle fitness record",
        "description": "Update fitness expiry date, status, vehicle association, or upload a replacement document file.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Fitness Record ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "New vehicle ID"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "New document file to replace existing"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "New vehicle ID"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated_fitness.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle fitness updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleFitness"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle fitness record or vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Toggle vehicle fitness status",
        "description": "Switches the fitness record status between Active (1) and Inactive (0).",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Fitness Record ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fitness status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle fitness status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle fitness record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/vehicle-fitness/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Fitness"
        ],
        "summary": "Delete vehicle fitness record",
        "description": "Deletes the vehicle fitness record and permanently removes any uploaded document file from disk.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Fitness Record ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle fitness deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Vehicle fitness deleted successfully"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle fitness record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Vehicle fitness record not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        },
        "security": [
          {
            "BearerAuth": []
          }
        ]
      }
    },
    "/api/driver/getAll": {
      "get": {
        "tags": [
          "Driver"
        ],
        "summary": "Get all drivers",
        "description": "Fetch all registered drivers with optional filtering by status and search keyword (name/phone/email).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Search by driver name, phone, or email",
            "example": "Rajesh"
          }
        ],
        "responses": {
          "200": {
            "description": "Drivers fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Drivers fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 10
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Driver"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/get/{id}": {
      "get": {
        "tags": [
          "Driver"
        ],
        "summary": "Get driver by ID",
        "description": "Fetch complete details for a single driver by their driver ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Driver"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/update/{id}": {
      "put": {
        "tags": [
          "Driver"
        ],
        "summary": "Update driver details",
        "description": "Updates driver name, phone, email, password, or status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateDriverPayload"
              }
            },
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_name": {
                    "type": "string",
                    "example": "Rajesh Kumar"
                  },
                  "driver_phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "driver_email": {
                    "type": "string",
                    "example": "rajesh.updated@boroma.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "NewSecret@123"
                  },
                  "profile_img": {
                    "type": "string",
                    "format": "binary",
                    "description": "Driver profile image file to replace old image"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Driver updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Driver"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Phone or email already used by another driver",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Driver"
        ],
        "summary": "Update Driver via PATCH",
        "description": "Updates driver name, phone, email, password, or status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateDriverPayload"
              }
            },
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_name": {
                    "type": "string",
                    "example": "Rajesh Kumar"
                  },
                  "driver_phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "driver_email": {
                    "type": "string",
                    "example": "rajesh.updated@boroma.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "NewSecret@123"
                  },
                  "profile_img": {
                    "type": "string",
                    "format": "binary",
                    "description": "Driver profile image file to replace old image"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Driver updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Driver"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Phone or email already used by another driver",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Driver"
        ],
        "summary": "Toggle driver status",
        "description": "Switches driver status between Active (1) and Inactive (0).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "driver_name": {
                          "type": "string",
                          "example": "Rajesh Kumar"
                        },
                        "status": {
                          "type": "integer",
                          "example": 1
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/delete/{id}": {
      "delete": {
        "tags": [
          "Driver"
        ],
        "summary": "Delete driver",
        "description": "Deletes a driver record permanently.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Driver deleted successfully"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Driver not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/register": {
      "post": {
        "tags": [
          "Driver"
        ],
        "summary": "Register a new driver",
        "description": "Registers a new driver. If password is not provided in payload, a strong 8-character password (with uppercase, lowercase, numbers, and special characters) is automatically generated.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateDriverPayload"
              }
            },
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "driver_name",
                  "driver_phone"
                ],
                "properties": {
                  "driver_name": {
                    "type": "string",
                    "example": "Rajesh Kumar"
                  },
                  "driver_phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "driver_email": {
                    "type": "string",
                    "example": "rajesh@boroma.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "Pass@123"
                  },
                  "profile_img": {
                    "type": "string",
                    "format": "binary",
                    "description": "Driver profile image file (PNG, JPG)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Driver registered successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver created successfully"
                    },
                    "generated_password": {
                      "type": "string",
                      "example": "U@4Mvuo9",
                      "description": "Returned only if password was auto-generated"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Driver"
                    }
                  }
                },
                "example": {
                  "success": true,
                  "message": "Driver created successfully",
                  "generated_password": "U@4Mvuo9",
                  "data": {
                    "id": 1,
                    "driver_name": "Rajesh Kumar",
                    "driver_phone": "9876543210",
                    "driver_email": "rajesh@boroma.com",
                    "status": 0,
                    "created_at": "2026-11-02T08:00:00.000Z",
                    "updated_at": "2026-11-02T08:00:00.000Z"
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing driver_name or driver_phone",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "driver_name and driver_phone are required"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Missing or invalid JWT token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - Driver phone or email already registered",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Driver with this phone number already exists"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/save": {
      "post": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Create driver document record (without ID)",
        "description": "Create a KYC document record for a driver by uploading a file (Licence or Aadhar Card) or providing doc_url. Note: If doc_type is 'A' (Aadhar), exp_date is always saved as null.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "driver_id",
                  "doc_type"
                ],
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the driver"
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L",
                    "description": "'L' for Licence, 'A' for Aadhar Card"
                  },
                  "doc_url": {
                    "type": "string",
                    "format": "binary",
                    "description": "Document file to upload (PDF, PNG, JPG)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31",
                    "description": "Expiry date (ignored / saved as null if doc_type is 'A')"
                  },
                  "status": {
                    "type": "integer",
                    "default": 1,
                    "example": 1,
                    "description": "1 = active, 0 = inactive"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "driver_id",
                  "doc_type"
                ],
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the driver"
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L",
                    "description": "'L' for Licence, 'A' for Aadhar Card"
                  },
                  "doc_url": {
                    "type": "string",
                    "example": "licence.pdf",
                    "description": "Document filename or URL"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31",
                    "description": "Expiry date (ignored / saved as null if doc_type is 'A')"
                  },
                  "status": {
                    "type": "integer",
                    "default": 1,
                    "example": 1,
                    "description": "1 = active, 0 = inactive"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Driver details created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SaveDriverDetailsResponse"
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing required fields or invalid doc_type",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found with provided driver_id",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Document type already exists for this driver",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/save/{id}": {
      "post": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Update driver document record via POST",
        "description": "Update an existing driver document record by its primary ID. If a new file is uploaded, the old file is deleted. If doc_type is 'A', exp_date is always saved as null.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Primary ID of the driver details record"
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the driver"
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L",
                    "description": "'L' for Licence, 'A' for Aadhar Card"
                  },
                  "doc_url": {
                    "type": "string",
                    "format": "binary",
                    "description": "New document file to upload"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31",
                    "description": "Expiry date (always null if doc_type is 'A')"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L"
                  },
                  "doc_url": {
                    "type": "string",
                    "example": "licence.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Driver details updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SaveDriverDetailsResponse"
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver details record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Update driver document record via PUT",
        "description": "Update an existing driver document record by its primary ID. If a new file is uploaded, the old file is deleted. If doc_type is 'A', exp_date is always saved as null.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Primary ID of the driver details record"
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L"
                  },
                  "doc_url": {
                    "type": "string",
                    "format": "binary",
                    "description": "New document file"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "driver_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "doc_type": {
                    "type": "string",
                    "enum": [
                      "L",
                      "A",
                      "BK"
                    ],
                    "example": "L"
                  },
                  "doc_url": {
                    "type": "string",
                    "example": "licence.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2030-12-31"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Driver details updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SaveDriverDetailsResponse"
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver details record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/get": {
      "get": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Get all driver details (with optional filters)",
        "description": "Retrieve all driver KYC document records. Supports filtering by driver_id, doc_type, and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "driver_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter records by driver_id"
          },
          {
            "name": "doc_type",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "L",
                "A",
                "BK"
              ]
            },
            "description": "'Filter by doc_type ('L' for Licence, 'A' for Aadhar)"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Driver details list fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/DriverDetailsListResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/get/{id}": {
      "get": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Get single driver detail by ID",
        "description": "Retrieve a specific driver document record by its primary ID, including driver profile details.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Primary ID of the driver details record"
          }
        ],
        "responses": {
          "200": {
            "description": "Driver detail record fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "$ref": "#/components/schemas/DriverDetails"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver details record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Toggle driver document status",
        "description": "Toggles status between 1 (active) and 0 (inactive).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Primary ID of the driver details record"
          }
        ],
        "responses": {
          "200": {
            "description": "Driver details status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver details status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "driver_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "doc_type": {
                          "type": "string",
                          "example": "L"
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver details record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-details/delete/{id}": {
      "delete": {
        "tags": [
          "Driver Details"
        ],
        "summary": "Delete driver document record",
        "description": "Permanently deletes the driver detail record and deletes the uploaded document file from disk.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Primary ID of the driver details record"
          }
        ],
        "responses": {
          "200": {
            "description": "Driver details record deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver details record deleted successfully"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver details record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/transport-types": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Transport Types for dropdown",
        "description": "Fetch active transport types (bus, car) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Transport Types fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Transport Types fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/car-types": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Car Types for dropdown",
        "description": "Fetch active car types (sedan, suv, etc.) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Car Types fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Car Types fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/bus-types": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Bus Types for dropdown",
        "description": "Fetch active bus seating types (10-15 seater, etc.) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Bus Types fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Bus Types fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/fuel-types": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Fuel Types for dropdown",
        "description": "Fetch active fuel types (petrol, diesel, cng, ev) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Fuel Types fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Fuel Types fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/bus-model": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Bus Models for dropdown",
        "description": "Fetch active bus models (bharat-benz, royal-cruiser) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Bus Models fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Bus Models fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/car-model": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get Car Models for dropdown",
        "description": "Fetch active car models (swift, dzire, wagon-r, innova) for dropdown selection.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Car Models fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Car Models fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "integer",
                            "example": 1
                          },
                          "category_name": {
                            "type": "string",
                            "example": "Car"
                          },
                          "short_name": {
                            "type": "string",
                            "example": "car"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-car-map/unmapped-vehicles": {
      "get": {
        "tags": [
          "Company Car Map"
        ],
        "summary": "Get all available / unmapped vehicles",
        "description": "Fetch vehicles that are active and not currently assigned to any company.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Available vehicles fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Available vehicles fetched successfully"
                    },
                    "count": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInfo"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/uploadRC": {
      "post": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Upload / Create a Vehicle RC record",
        "description": "Create a Vehicle RC record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle RC file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle RC created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleRC"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/getAllRC": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get all Vehicle RC records",
        "description": "Retrieve all Vehicle RC records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleRC"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get Vehicle RC records for a specific vehicle",
        "description": "Retrieve all Vehicle RC records associated with a specific vehical_id.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "ID of the vehicle"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleRC"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/get/{id}": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get Vehicle RC record by ID",
        "description": "Retrieve a specific Vehicle RC record by its primary key ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC record fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC record fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleRC"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/update/{id}": {
      "put": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Update Vehicle RC record",
        "description": "Update Vehicle RC record by ID with new document file or details.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "document": {
                    "type": "string",
                    "format": "binary"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2029-01-01"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2029-01-01"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle RC record updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC record updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleRC"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Toggle Vehicle RC record status",
        "description": "Toggle status between 1 (active) and 0 (inactive).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Delete Vehicle RC record",
        "description": "Permanently delete a Vehicle RC record and delete its file from disk.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC record deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC record deleted successfully"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/uploadInsurance": {
      "post": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Upload / Create a Vehicle Insurance record",
        "description": "Create a Vehicle Insurance record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle Insurance file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle Insurance created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInsurance"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/getAllInsurance": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get all Vehicle Insurance records",
        "description": "Retrieve all Vehicle Insurance records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInsurance"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/vehical/{vehical_id}": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get Vehicle Insurance records for a specific vehicle",
        "description": "Retrieve all Vehicle Insurance records associated with a specific vehical_id.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "ID of the vehicle"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInsurance"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/get/{id}": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get Vehicle Insurance record by ID",
        "description": "Retrieve a specific Vehicle Insurance record by its primary key ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance record fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance record fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInsurance"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/update/{id}": {
      "put": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Update Vehicle Insurance record",
        "description": "Update Vehicle Insurance record by ID with new document file or details.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "document": {
                    "type": "string",
                    "format": "binary"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2029-01-01"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/updated.pdf"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2029-01-01"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Vehicle Insurance record updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance record updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInsurance"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Toggle Vehicle Insurance record status",
        "description": "Toggle status between 1 (active) and 0 (inactive).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/delete/{id}": {
      "delete": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Delete Vehicle Insurance record",
        "description": "Permanently delete a Vehicle Insurance record and delete its file from disk.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance record deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance record deleted successfully"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/allowed-short-names": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get all allowed category short names",
        "description": "Returns the list of all available distinct master category short_names.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Allowed short names fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Allowed short names fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "string",
                        "example": "Transport_Type"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/by-short-name": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get categories grouped by short_name",
        "description": "Fetch categories grouped by short_name as object keys. Supports optional ?short_name=... and ?status=...",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "short_name",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Filter by specific short_name"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (default: 1)"
          }
        ],
        "responses": {
          "200": {
            "description": "Categories fetched by short name successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched by short name successfully"
                    },
                    "data": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Category"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/get-by-short-name": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get categories grouped by short_name",
        "description": "Fetch categories grouped by short_name as object keys. Supports optional ?short_name=... and ?status=...",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "short_name",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Filter by specific short_name"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (default: 1)"
          }
        ],
        "responses": {
          "200": {
            "description": "Categories fetched by short name successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched by short name successfully"
                    },
                    "data": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Category"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/by-short-name/{short_name}": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get categories for a specific short_name via URL path",
        "description": "Fetch active categories under a specific short_name parameter (e.g. /by-short-name/Transport_Type).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "short_name",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Category short_name (e.g. Transport_Type, Car_Type)"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (default: 1)"
          }
        ],
        "responses": {
          "200": {
            "description": "Categories fetched by short name successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched by short name successfully"
                    },
                    "data": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Category"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category/get-by-short-name/{short_name}": {
      "get": {
        "tags": [
          "Category"
        ],
        "summary": "Get categories for a specific short_name via URL path",
        "description": "Fetch active categories under a specific short_name parameter (e.g. /by-short-name/Transport_Type).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "short_name",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Category short_name (e.g. Transport_Type, Car_Type)"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (default: 1)"
          }
        ],
        "responses": {
          "200": {
            "description": "Categories fetched by short name successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched by short name successfully"
                    },
                    "data": {
                      "type": "object",
                      "additionalProperties": {
                        "type": "array",
                        "items": {
                          "$ref": "#/components/schemas/Category"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/vehicle-details": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get complete vehicle master details (vehicles + categories + images)",
        "description": "Returns all vehicles with their full details, mapped categories and images.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by vehicle status"
          },
          {
            "name": "search",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Search by vehicle number"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle full details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "count": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInfo"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/vehicle-details/{vehicle_id}": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get complete vehicle master details by vehicle ID",
        "description": "Returns full vehicle details with mapped categories and gallery images.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInfo"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-info/getAll": {
      "get": {
        "tags": [
          "Vehicle Info"
        ],
        "summary": "Get complete vehicle master details (vehicles + categories + images)",
        "description": "Returns all vehicles with their full details, mapped categories and images.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by vehicle status"
          },
          {
            "name": "search",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Search by vehicle number"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle full details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "count": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInfo"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/details": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Master vehicle listing with categories and images (alias)",
        "description": "Complete list of vehicles with all mapped categories and image galleries.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle full details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "/api/category-vehicle-map/details/{vehicle_id}": {
      "get": {
        "tags": [
          "Category Vehicle Map"
        ],
        "summary": "Master single vehicle details with categories and images (alias)",
        "description": "Complete details for single vehicle with all mapped categories and images.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehicle_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Vehicle ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle details fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/save": {
      "post": {
        "tags": [
          "Driver"
        ],
        "summary": "Register / Create Driver (alias of /register)",
        "description": "Registers a new driver. If password is not provided in payload, a strong 8-character password (with uppercase, lowercase, numbers, and special characters) is automatically generated.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateDriverPayload"
              }
            },
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "driver_name",
                  "driver_phone"
                ],
                "properties": {
                  "driver_name": {
                    "type": "string",
                    "example": "Rajesh Kumar"
                  },
                  "driver_phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "driver_email": {
                    "type": "string",
                    "example": "rajesh@boroma.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "Pass@123"
                  },
                  "profile_img": {
                    "type": "string",
                    "format": "binary",
                    "description": "Driver profile image file (PNG, JPG)"
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Driver registered successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver created successfully"
                    },
                    "generated_password": {
                      "type": "string",
                      "example": "U@4Mvuo9",
                      "description": "Returned only if password was auto-generated"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Driver"
                    }
                  }
                },
                "example": {
                  "success": true,
                  "message": "Driver created successfully",
                  "generated_password": "U@4Mvuo9",
                  "data": {
                    "id": 1,
                    "driver_name": "Rajesh Kumar",
                    "driver_phone": "9876543210",
                    "driver_email": "rajesh@boroma.com",
                    "status": 0,
                    "created_at": "2026-11-02T08:00:00.000Z",
                    "updated_at": "2026-11-02T08:00:00.000Z"
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request - Missing driver_name or driver_phone",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "driver_name and driver_phone are required"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Missing or invalid JWT token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied , Token is required"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden - Requires SUPERADMIN role",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Access Denied"
                }
              }
            }
          },
          "409": {
            "description": "Conflict - Driver phone or email already registered",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Driver with this phone number already exists"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/get": {
      "get": {
        "tags": [
          "Driver"
        ],
        "summary": "Get All Drivers (alias of /getAll)",
        "description": "Fetch all registered drivers with optional filtering by status and search keyword (name/phone/email).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          },
          {
            "name": "search",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Search by driver name, phone, or email",
            "example": "Rajesh"
          }
        ],
        "responses": {
          "200": {
            "description": "Drivers fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Drivers fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 10
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Driver"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Driver"
        ],
        "summary": "Toggle Driver Status (alias with /toggle-status/:id)",
        "description": "Switches driver status between Active (1) and Inactive (0).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Driver ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "driver_name": {
                          "type": "string",
                          "example": "Rajesh Kumar"
                        },
                        "status": {
                          "type": "integer",
                          "example": 1
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Driver not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/save": {
      "post": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Create Vehicle RC (alias)",
        "description": "Create a Vehicle RC record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle RC file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle RC created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleRC"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/create": {
      "post": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Create Vehicle RC (alias)",
        "description": "Create a Vehicle RC record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle RC file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle RC created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleRC"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/getAll": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get all Vehicle RC records (alias)",
        "description": "Retrieve all Vehicle RC records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleRC"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/get": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get all Vehicle RC records (alias)",
        "description": "Retrieve all Vehicle RC records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleRC"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/vehicle/{vehicle_id}": {
      "get": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Get Vehicle RC records by vehicle_id (alias)",
        "description": "Retrieve all Vehicle RC records associated with a specific vehical_id.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "ID of the vehicle"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleRC"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-rc/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Vehicle RC"
        ],
        "summary": "Toggle Vehicle RC Status (alias)",
        "description": "Toggle status between 1 (active) and 0 (inactive).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle RC status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle RC status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/save": {
      "post": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Create Vehicle Insurance (alias)",
        "description": "Create a Vehicle Insurance record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle Insurance file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle Insurance created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInsurance"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/create": {
      "post": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Create Vehicle Insurance (alias)",
        "description": "Create a Vehicle Insurance record by uploading a document (PDF, JPG, PNG) or providing a document URL.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document": {
                    "type": "string",
                    "format": "binary",
                    "description": "Vehicle Insurance file (PDF/Image)"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            },
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "vehical_id"
                ],
                "properties": {
                  "vehical_id": {
                    "type": "integer",
                    "example": 1,
                    "description": "ID of the vehicle"
                  },
                  "document_url": {
                    "type": "string",
                    "example": "https://example.com/doc.pdf",
                    "description": "URL or path to document"
                  },
                  "exp_date": {
                    "type": "string",
                    "format": "date",
                    "example": "2028-12-31",
                    "description": "Expiry date (YYYY-MM-DD)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Vehicle Insurance created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/VehicleInsurance"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Bad Request",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/getAll": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get all Vehicle Insurance records (alias)",
        "description": "Retrieve all Vehicle Insurance records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInsurance"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/get": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get all Vehicle Insurance records (alias)",
        "description": "Retrieve all Vehicle Insurance records with optional filters for vehical_id and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by status (1 = active, 0 = inactive)"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInsurance"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/vehicle/{vehicle_id}": {
      "get": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Get Vehicle Insurance records by vehicle_id (alias)",
        "description": "Retrieve all Vehicle Insurance records associated with a specific vehical_id.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "vehical_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "ID of the vehicle"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance records fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance records fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/VehicleInsurance"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/vehicle-insurance/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Vehicle Insurance"
        ],
        "summary": "Toggle Vehicle Insurance Status (alias)",
        "description": "Toggle status between 1 (active) and 0 (inactive).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Vehicle Insurance status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Vehicle Insurance status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "vehical_id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Forbidden",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-operator-admin/create": {
      "post": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Create a new Company Operator",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCompanyOperatorPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company Operator created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company Operator created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyOperator"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error"
          },
          "401": {
            "description": "Unauthorized"
          },
          "403": {
            "description": "Forbidden - SUPERADMIN required"
          },
          "409": {
            "description": "Operator with email/mobile already exists"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/company-operator-admin/get-all": {
      "get": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Get all Company Operators (supports search, filters & pagination)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "search",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Search by name, email, or mobile"
          },
          {
            "name": "is_active",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by active status"
          },
          {
            "name": "is_approved",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [
                0,
                1
              ]
            },
            "description": "Filter by approved status"
          },
          {
            "name": "page",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 1
            },
            "description": "Page number"
          },
          {
            "name": "limit",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 10
            },
            "description": "Items per page"
          }
        ],
        "responses": {
          "200": {
            "description": "Operators fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "total": {
                      "type": "integer",
                      "example": 15
                    },
                    "page": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyOperator"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/company-operator-admin/get/{id}": {
      "get": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Get Company Operator by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Operator ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Company Operator fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyOperator"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Operator not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/company-operator-admin/update/{id}": {
      "patch": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Update Company Operator details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Operator ID"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateCompanyOperatorPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Company Operator updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company Operator updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyOperator"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Operator not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/company-operator-admin/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Toggle Company Operator active status (is_active: 1 <-> 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Operator ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Status toggled successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Operator status updated successfully"
                    },
                    "is_active": {
                      "type": "integer",
                      "example": 0
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Operator not found"
          }
        }
      }
    },
    "/api/company-operator-admin/toggle-approval/{id}": {
      "patch": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Toggle Company Operator approval status (is_approved: 1 <-> 0)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Operator ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Approval toggled successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Operator approval status updated successfully"
                    },
                    "is_approved": {
                      "type": "integer",
                      "example": 1
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Operator not found"
          }
        }
      }
    },
    "/api/company-operator-admin/delete/{id}": {
      "delete": {
        "tags": [
          "Company Operator"
        ],
        "summary": "Delete Company Operator by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Operator ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Operator deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company Operator deleted successfully"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Operator not found"
          }
        }
      }
    },
    "/api/booking/save": {
      "post": {
        "tags": [
          "Booking"
        ],
        "summary": "Create a new Booking (Unified API: saves Guest + Booking details in single request)",
        "description": "Guest details (guest_name, mobile, email) will be saved/found in guest table with password/otp as null for future login. Booking record will be created in booking table with auto-generated booking_id.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateBookingPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Booking created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Booking created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Booking"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error - required fields missing or invalid category ID"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/booking/getAll": {
      "get": {
        "tags": [
          "Booking"
        ],
        "summary": "Get All Bookings with relations (Guest, TransportType, VehicleType)",
        "parameters": [
          {
            "name": "search",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Search by booking_id or pickup_place"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by booking status (1 = Active, 2 = Assigned, 0 = Cancelled)"
          },
          {
            "name": "date",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            },
            "description": "Filter by booking date (YYYY-MM-DD)"
          },
          {
            "name": "transport_type",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by transport_type category ID"
          },
          {
            "name": "vehicle_type",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by vehicle_type category ID"
          },
          {
            "name": "page",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 1
            },
            "description": "Page number"
          },
          {
            "name": "limit",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 10
            },
            "description": "Items per page"
          }
        ],
        "responses": {
          "200": {
            "description": "Bookings fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "total": {
                      "type": "integer",
                      "example": 25
                    },
                    "page": {
                      "type": "integer",
                      "example": 1
                    },
                    "totalPages": {
                      "type": "integer",
                      "example": 3
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/Booking"
                      }
                    }
                  }
                }
              }
            }
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/booking/get/{id}": {
      "get": {
        "tags": [
          "Booking"
        ],
        "summary": "Get Single Booking by ID with Guest and Category details",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Booking fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "$ref": "#/components/schemas/Booking"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Booking not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/booking/update/{id}": {
      "put": {
        "tags": [
          "Booking"
        ],
        "summary": "Update Booking & associated Guest details in single API",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking Record ID"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateBookingPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Booking updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Booking and Guest details updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Booking"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Booking not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      },
      "patch": {
        "tags": [
          "Booking"
        ],
        "summary": "Update Booking & associated Guest details (PATCH alias)",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking Record ID"
          }
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateBookingPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Booking updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Booking and Guest details updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/Booking"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/booking/delete/{id}": {
      "delete": {
        "tags": [
          "Booking"
        ],
        "summary": "Delete Booking by ID",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking Record ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Booking deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Booking deleted successfully"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Booking not found"
          }
        }
      }
    },
    "/api/booking-assign/available-transports": {
      "get": {
        "tags": [
          "Booking Assign Transport"
        ],
        "summary": "Get Available Transports / Vehicles for assignment",
        "description": "Returns active vehicles with their transport_type, vehicle_type, and seat capacity. Can optionally filter matching a booking.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Optional booking ID to auto-match required seats & vehicle_type"
          },
          {
            "name": "vehicle_type",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Category ID for vehicle type filter"
          },
          {
            "name": "min_seats",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Minimum seats required filter"
          }
        ],
        "responses": {
          "200": {
            "description": "Available transports fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Available transports fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/AvailableTransport"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized"
          }
        }
      }
    },
    "/api/booking-assign/available-transports/{booking_id}": {
      "get": {
        "tags": [
          "Booking Assign Transport"
        ],
        "summary": "Get Available Transports tailored to a specific Booking",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Available transports matching booking requirements",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "total": {
                      "type": "integer",
                      "example": 3
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/AvailableTransport"
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Booking not found"
          }
        }
      }
    },
    "/api/booking-assign/assign": {
      "post": {
        "tags": [
          "Booking Assign Transport"
        ],
        "summary": "Assign Transport / Vehicle to a Booking",
        "description": "approved_by and approved_type are automatically extracted from the authenticated admin JWT token (req.user.id and req.user.role). Also marks booking status as 2 (Assigned).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/AssignTransportPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Transport assigned successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Transport assigned successfully to booking"
                    },
                    "data": {
                      "$ref": "#/components/schemas/BookingAssignTransport"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "booking_id or transport_id missing"
          },
          "401": {
            "description": "Unauthorized - Token required"
          },
          "404": {
            "description": "Booking or Vehicle not found"
          },
          "500": {
            "description": "Internal server error"
          }
        }
      }
    },
    "/api/booking-assign/getAll": {
      "get": {
        "tags": [
          "Booking Assign Transport"
        ],
        "summary": "Get all assigned transports / vehicle assignments",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by booking ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status"
          }
        ],
        "responses": {
          "200": {
            "description": "Assigned transports fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "total": {
                      "type": "integer",
                      "example": 10
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/BookingAssignTransport"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized"
          }
        }
      }
    },
    "/api/booking-assign/by-booking/{booking_id}": {
      "get": {
        "tags": [
          "Booking Assign Transport"
        ],
        "summary": "Get assigned transport details for a specific Booking",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking ID"
          }
        ],
        "responses": {
          "200": {
            "description": "Assigned transport details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "$ref": "#/components/schemas/BookingAssignTransport"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "No transport assigned yet for this booking"
          }
        }
      }
    },
    "/api/driver-assign/getAll": {
      "get": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Get all driver assignments",
        "description": "Fetch all driver assignments with optional filtering by booking_id, assign_transport_id, and status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by booking ID",
            "example": 1
          },
          {
            "name": "assign_transport_id",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by assigned transport ID",
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "required": false,
            "schema": {
              "type": "integer"
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver assignments fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assignments fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 5
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/DriverAssign"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/by-booking/{booking_id}": {
      "get": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Get driver assignments for specific booking",
        "description": "Fetch all driver assignments linked to a specific booking ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "booking_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Booking ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver assignments fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assignments for booking fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/DriverAssign"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/get/{id}": {
      "get": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Get driver assignment by ID",
        "description": "Fetch complete details for a single driver assignment by assignment ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Assignment ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver assignment fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assignment fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/DriverAssign"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Assignment not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/update/{id}": {
      "put": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Update driver assignment",
        "description": "Updates booking_id, assign_transport_id, or status of an existing assignment.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Assignment ID to update",
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "booking_id": {
                    "type": "integer",
                    "example": 1
                  },
                  "assign_transport_id": {
                    "type": "integer",
                    "example": 2
                  },
                  "status": {
                    "type": "integer",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Driver assignment updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assignment updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/DriverAssign"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Assignment, Booking, or Assigned Transport not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/{id}/toggle-status": {
      "patch": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Toggle driver assignment status",
        "description": "Switches assignment status between Active (1) and Inactive (0).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Assignment ID",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver assignment status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assignment status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Assignment not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/delete/{id}": {
      "delete": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Delete driver assignment",
        "description": "Deletes a driver assignment record permanently.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "description": "Assignment ID to delete",
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Driver assignment deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                },
                "example": {
                  "success": true,
                  "message": "Driver assignment deleted successfully"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Assignment not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                },
                "example": {
                  "success": false,
                  "message": "Driver assignment not found"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/driver-assign/create": {
      "post": {
        "tags": [
          "Driver Assign"
        ],
        "summary": "Create driver assignment",
        "description": "Assigns driver details for a booking and assigned transport.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateDriverAssignPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Driver assigned successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Driver assigned successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/DriverAssign"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Missing required fields",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - Token is required or invalid",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Booking or Assigned Transport not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/create": {
      "post": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Create company reserved car",
        "description": "Reserve a vehicle for a company with optional opening and closing times.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateCompanyReserveCarPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company reserved car created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved car created successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyReserveCar"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company or Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Vehicle already reserved for this company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/getAll": {
      "get": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Get all company reserved cars",
        "description": "Fetch all reserved car entries with optional company_id, transport_id, status, and search filters.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "company_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by company ID"
          },
          {
            "name": "transport_id",
            "in": "query",
            "schema": {
              "type": "integer"
            },
            "description": "Filter by transport/vehicle ID"
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [0, 1]
            },
            "description": "Filter by status (1 = Active, 0 = Inactive)"
          },
          {
            "name": "active_on",
            "in": "query",
            "schema": {
              "type": "string",
              "format": "date"
            },
            "description": "Filter reservations active on a specific date (YYYY-MM-DD)"
          },
          {
            "name": "current",
            "in": "query",
            "schema": {
              "type": "boolean"
            },
            "description": "When true, return reservations active today"
          },
          {
            "name": "search",
            "in": "query",
            "schema": {
              "type": "string"
            },
            "description": "Search by vehicle_no"
          }
        ],
        "responses": {
          "200": {
            "description": "Company reserved cars fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved cars fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyReserveCar"
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/company/{company_id}": {
      "get": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Get reserved cars by company ID",
        "description": "Fetch all reserved car entries for a specific company.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "company_id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "example": 1
          },
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "integer",
              "enum": [0, 1]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Company reserved cars fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved cars fetched successfully"
                    },
                    "total": {
                      "type": "integer",
                      "example": 1
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "$ref": "#/components/schemas/CompanyReserveCar"
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/get/{id}": {
      "get": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Get company reserved car by ID",
        "description": "Fetch a single company reserved car entry by ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company reserved car fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved car fetched successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyReserveCar"
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company reserved car not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/update/{id}": {
      "put": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Update company reserved car",
        "description": "Update company_id, transport_id, openning_time, close_time, or status of a reserved car entry.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "example": 1
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateCompanyReserveCarPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Company reserved car updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved car updated successfully"
                    },
                    "data": {
                      "$ref": "#/components/schemas/CompanyReserveCar"
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Record, Company, or Vehicle not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Vehicle already reserved for this company",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal Server Error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Toggle company reserved car status",
        "description": "Switches status between Active (1) and Inactive (0).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company reserved car status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Company reserved car status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "integer",
                          "example": 1
                        },
                        "status": {
                          "type": "integer",
                          "example": 0
                        },
                        "updated_at": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company reserved car not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/company-reserve-cars/delete/{id}": {
      "delete": {
        "tags": [
          "Company Reserve Cars"
        ],
        "summary": "Delete company reserved car",
        "description": "Deletes a company reserved car record permanently.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "integer"
            },
            "example": 1
          }
        ],
        "responses": {
          "200": {
            "description": "Company reserved car deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                }
              }
            }
          },
          "404": {
            "description": "Company reserved car not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/available-transports": {
      "get": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Get available vehicles for replacement",
        "description": "Returns active vehicles not booked in fixed bookings, on-demand bookings, or overlapping active replacement car records.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "company_reserve_id",
            "in": "query",
            "schema": { "type": "integer" }
          },
          {
            "name": "start_date",
            "in": "query",
            "schema": { "type": "string", "format": "date" }
          },
          {
            "name": "end_date",
            "in": "query",
            "schema": { "type": "string", "format": "date" }
          },
          {
            "name": "exclude_id",
            "in": "query",
            "schema": { "type": "integer" }
          },
          {
            "name": "min_seats",
            "in": "query",
            "schema": { "type": "integer" }
          },
          {
            "name": "search",
            "in": "query",
            "schema": { "type": "string" }
          }
        ],
        "responses": {
          "200": {
            "description": "Available replacement vehicles fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardSuccessResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/create": {
      "post": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Assign a replacement car for a fixed booking",
        "description": "Temporarily assigns a replacement vehicle to a company_reserve_cars entry for a specified date range.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/CreateReplaceCarPayload"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Replacement car assigned successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Replacement car assigned successfully" },
                    "data": { "$ref": "#/components/schemas/ReplaceCar" }
                  }
                }
              }
            }
          },
          "409": {
            "description": "Vehicle or fixed booking conflict",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/StandardErrorResponse" }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/getAll": {
      "get": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Get all replacement cars",
        "description": "Fetches all replacement car records with optional filters.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          { "name": "company_reserve_id", "in": "query", "schema": { "type": "integer" } },
          { "name": "company_id", "in": "query", "schema": { "type": "integer" } },
          { "name": "transport_id", "in": "query", "schema": { "type": "integer" } },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] } },
          { "name": "active_on", "in": "query", "schema": { "type": "string", "format": "date" } },
          { "name": "current", "in": "query", "schema": { "type": "boolean" } },
          { "name": "search", "in": "query", "schema": { "type": "string" } }
        ],
        "responses": {
          "200": {
            "description": "Replacement cars fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": {
                      "type": "array",
                      "items": { "$ref": "#/components/schemas/ReplaceCar" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/reserve/{company_reserve_id}": {
      "get": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Get replacement cars by fixed booking ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "company_reserve_id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          },
          {
            "name": "status",
            "in": "query",
            "schema": { "type": "integer", "enum": [0, 1] }
          }
        ],
        "responses": {
          "200": {
            "description": "Fixed booking replacement cars fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": {
                      "type": "array",
                      "items": { "$ref": "#/components/schemas/ReplaceCar" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/company/{company_id}": {
      "get": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Get replacement cars by company ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "company_id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          },
          {
            "name": "status",
            "in": "query",
            "schema": { "type": "integer", "enum": [0, 1] }
          }
        ],
        "responses": {
          "200": {
            "description": "Company replacement cars fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": {
                      "type": "array",
                      "items": { "$ref": "#/components/schemas/ReplaceCar" }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/get/{id}": {
      "get": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Get replacement car by ID",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          }
        ],
        "responses": {
          "200": {
            "description": "Replacement car fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/ReplaceCar" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/update/{id}": {
      "put": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Update replacement car",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/UpdateReplaceCarPayload"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Replacement car updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/ReplaceCar" }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/toggle-status/{id}": {
      "patch": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Toggle replacement car status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          }
        ],
        "responses": {
          "200": {
            "description": "Replacement car status updated successfully",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" }
              }
            }
          }
        }
      }
    },
    "/api/replace-car/delete/{id}": {
      "delete": {
        "tags": [
          "Replace Car"
        ],
        "summary": "Delete replacement car",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": { "type": "integer" }
          }
        ],
        "responses": {
          "200": {
            "description": "Replacement car deleted successfully",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" }
              }
            }
          }
        }
      }
    },
    "/api/company-booking-rates/create": {
      "post": {
        "tags": ["Company Booking Rates"],
        "summary": "Create a fixed booking rate",
        "description": "Create a rate configuration linked to a fixed booking (company_reserve_cars.id).",
        "security": [{ "BearerAuth": [] }],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateCompanyBookingRatePayload" }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company booking rate created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Company booking rate created successfully" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingRate" }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "404": {
            "description": "Fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Active booking rate already exists for this fixed booking",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/getAll": {
      "get": {
        "tags": ["Company Booking Rates"],
        "summary": "Get all fixed booking rates",
        "description": "Fetch all company booking rates with optional filters for booking_id, company_id, and status.",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "booking_id", "in": "query", "schema": { "type": "integer" }, "description": "Filter by fixed booking ID (company_reserve_cars.id)" },
          { "name": "company_id", "in": "query", "schema": { "type": "integer" }, "description": "Filter by company ID" },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] }, "description": "Filter by status (1 = active, 0 = inactive)" }
        ],
        "responses": {
          "200": {
            "description": "Company booking rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Company booking rates fetched successfully" },
                    "total": { "type": "integer", "example": 1 },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingRate" } }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/company-booking-rates/booking/{booking_id}": {
      "get": {
        "tags": ["Company Booking Rates"],
        "summary": "Get rates by fixed booking ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "booking_id", "in": "path", "required": true, "schema": { "type": "integer" }, "description": "Fixed booking ID (company_reserve_cars.id)" },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] } }
        ],
        "responses": {
          "200": {
            "description": "Fixed booking rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingRate" } }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/company/{company_id}": {
      "get": {
        "tags": ["Company Booking Rates"],
        "summary": "Get fixed booking rates by company ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "company_id", "in": "path", "required": true, "schema": { "type": "integer" } },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] } }
        ],
        "responses": {
          "200": {
            "description": "Company booking rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingRate" } }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/get/{id}": {
      "get": {
        "tags": ["Company Booking Rates"],
        "summary": "Get fixed booking rate by ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking rate fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingRate" }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company booking rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/update/{id}": {
      "put": {
        "tags": ["Company Booking Rates"],
        "summary": "Update fixed booking rate",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/UpdateCompanyBookingRatePayload" }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Company booking rate updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingRate" }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "404": {
            "description": "Rate or fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Active booking rate already exists for this fixed booking",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/toggle-status/{id}": {
      "patch": {
        "tags": ["Company Booking Rates"],
        "summary": "Toggle fixed booking rate status",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking rate status updated successfully",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" } } }
          },
          "404": {
            "description": "Company booking rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Another active booking rate already exists for this fixed booking",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-rates/delete/{id}": {
      "delete": {
        "tags": ["Company Booking Rates"],
        "summary": "Delete fixed booking rate",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking rate deleted successfully",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" } } }
          },
          "404": {
            "description": "Company booking rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/create": {
      "post": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Create a fixed booking monthly rate",
        "description": "Create a monthly rate breakdown linked to a fixed booking (company_reserve_cars.id).",
        "security": [{ "BearerAuth": [] }],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/CreateCompanyBookingMonthRatePayload" }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Company booking monthly rate created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Company booking monthly rate created successfully" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingMonthRate" }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "404": {
            "description": "Fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Active monthly rate already exists for this fixed booking, month, and year",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/getAll": {
      "get": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Get all fixed booking monthly rates",
        "description": "Fetch all company booking monthly rates with optional filters for booking_id, company_id, month, year, and status.",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "booking_id", "in": "query", "schema": { "type": "integer" }, "description": "Filter by fixed booking ID (company_reserve_cars.id)" },
          { "name": "company_id", "in": "query", "schema": { "type": "integer" }, "description": "Filter by company ID" },
          { "name": "month", "in": "query", "schema": { "type": "integer", "minimum": 1, "maximum": 12 }, "description": "Filter by month (1-12)" },
          { "name": "year", "in": "query", "schema": { "type": "integer" }, "description": "Filter by year (e.g. 2026)" },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] }, "description": "Filter by status (1 = active, 0 = inactive)" }
        ],
        "responses": {
          "200": {
            "description": "Company booking monthly rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string", "example": "Company booking monthly rates fetched successfully" },
                    "total": { "type": "integer", "example": 1 },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingMonthRate" } }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/company-booking-month-rates/booking/{booking_id}": {
      "get": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Get monthly rates by fixed booking ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "booking_id", "in": "path", "required": true, "schema": { "type": "integer" }, "description": "Fixed booking ID (company_reserve_cars.id)" },
          { "name": "month", "in": "query", "schema": { "type": "integer", "minimum": 1, "maximum": 12 } },
          { "name": "year", "in": "query", "schema": { "type": "integer" } },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] } }
        ],
        "responses": {
          "200": {
            "description": "Fixed booking monthly rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingMonthRate" } }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/company/{company_id}": {
      "get": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Get fixed booking monthly rates by company ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "company_id", "in": "path", "required": true, "schema": { "type": "integer" } },
          { "name": "month", "in": "query", "schema": { "type": "integer", "minimum": 1, "maximum": 12 } },
          { "name": "year", "in": "query", "schema": { "type": "integer" } },
          { "name": "status", "in": "query", "schema": { "type": "integer", "enum": [0, 1] } }
        ],
        "responses": {
          "200": {
            "description": "Company booking monthly rates fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "total": { "type": "integer" },
                    "data": { "type": "array", "items": { "$ref": "#/components/schemas/CompanyBookingMonthRate" } }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/get/{id}": {
      "get": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Get fixed booking monthly rate by ID",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking monthly rate fetched successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingMonthRate" }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Company booking monthly rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/update/{id}": {
      "put": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Update fixed booking monthly rate",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/UpdateCompanyBookingMonthRatePayload" }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Company booking monthly rate updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": { "type": "boolean", "example": true },
                    "message": { "type": "string" },
                    "data": { "$ref": "#/components/schemas/CompanyBookingMonthRate" }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "404": {
            "description": "Monthly rate or fixed booking not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Active monthly rate already exists for this fixed booking, month, and year",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/toggle-status/{id}": {
      "patch": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Toggle fixed booking monthly rate status",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking monthly rate status updated successfully",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" } } }
          },
          "404": {
            "description": "Company booking monthly rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          },
          "409": {
            "description": "Another active monthly rate already exists for this fixed booking, month, and year",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    },
    "/api/company-booking-month-rates/delete/{id}": {
      "delete": {
        "tags": ["Company Booking Month Rates"],
        "summary": "Delete fixed booking monthly rate",
        "security": [{ "BearerAuth": [] }],
        "parameters": [
          { "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }
        ],
        "responses": {
          "200": {
            "description": "Company booking monthly rate deleted successfully",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardSuccessResponse" } } }
          },
          "404": {
            "description": "Company booking monthly rate not found",
            "content": { "application/json": { "schema": { "$ref": "#/components/schemas/StandardErrorResponse" } } }
          }
        }
      }
    }
  }
};

module.exports = swaggerDocument;
