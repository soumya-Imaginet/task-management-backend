const asyncHandler = require('express-async-handler');
const User = require('../models/userModel');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private (Admin/Employee?) - Assuming Admin sees all, or everyone can see contact list
const getEmployees = asyncHandler(async (req, res) => {
    const employees = await User.find({ role: 'employee' }).select('-password');
    res.json(employees);
});

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private (Admin)
const createEmployee = asyncHandler(async (req, res) => {
    const { name, email, password, department, designation } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
        role: 'employee',
        department,
        designation
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private (Admin)
const updateEmployee = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.department = req.body.department || user.department;
        user.designation = req.body.designation || user.designation;
        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private (Admin)
const deleteEmployee = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        await user.deleteOne();
        res.json({ message: 'User removed' });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

module.exports = { getEmployees, createEmployee, updateEmployee, deleteEmployee };
