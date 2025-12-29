-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3307
-- Generation Time: Nov 16, 2025 at 03:42 PM
-- Server version: 11.5.2-MariaDB
-- PHP Version: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `school_management`
--

-- --------------------------------------------------------

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
CREATE TABLE IF NOT EXISTS `attendance` (
  `attendance_id` int(11) NOT NULL AUTO_INCREMENT,
  `class_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  `timestamp` datetime DEFAULT current_timestamp(),
  `method` varchar(64) DEFAULT NULL,
  `meta` text DEFAULT NULL,
  PRIMARY KEY (`attendance_id`),
  UNIQUE KEY `uniq_attendance` (`class_id`,`student_id`),
  KEY `idx_class` (`class_id`),
  KEY `idx_student` (`student_id`)
) ENGINE=InnoDB AUTO_INCREMENT=59 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_uca1400_ai_ci;

--
-- Dumping data for table `attendance`
--

INSERT INTO `attendance` (`attendance_id`, `class_id`, `student_id`, `timestamp`, `method`, `meta`) VALUES
(54, 1, 1, '2025-11-15 20:35:05', 'qr', '{\"device\":\"phone\",\"ip\":\"192.168.1.10\"}'),
(55, 1, 5, '2025-11-15 20:35:40', 'qr', '{\"device\":\"phone\",\"ip\":\"192.168.1.11\"}'),
(56, 1, 6, '2025-11-15 20:36:10', 'manual', '{\"marked_by\":\"teacher:1\"}'),
(58, 6, 5, '2025-11-09 19:34:12', 'qr', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `class`
--

DROP TABLE IF EXISTS `class`;
CREATE TABLE IF NOT EXISTS `class` (
  `class_id` int(11) NOT NULL AUTO_INCREMENT,
  `qrcode` varchar(255) NOT NULL,
  `datetime` datetime NOT NULL,
  `filiere` varchar(100) NOT NULL,
  `teacher_id` int(11) DEFAULT NULL,
  `class_name` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`class_id`),
  KEY `teacher_id` (`teacher_id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `class`
--

INSERT INTO `class` (`class_id`, `qrcode`, `datetime`, `filiere`, `teacher_id`, `class_name`) VALUES
(1, 'qr001.png', '2025-11-09 09:00:00', 'Computer Science', 1, 'Web Programming'),
(6, '576f4f01-aaae-4386-982e-67e9eff9cffd', '2025-11-09 19:32:40', 'Business Management', 1, 'database'),
(16, '54e56377-a6ab-424b-8f49-2eb70c0fc145', '2025-11-16 16:37:52', 'Computer Science', 1, 'embarqué');

-- --------------------------------------------------------

--
-- Table structure for table `class_student`
--

DROP TABLE IF EXISTS `class_student`;
CREATE TABLE IF NOT EXISTS `class_student` (
  `class_id` int(11) NOT NULL,
  `student_id` int(11) NOT NULL,
  PRIMARY KEY (`class_id`,`student_id`),
  KEY `student_id` (`student_id`)
) ENGINE=MyISAM DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `class_student`
--

INSERT INTO `class_student` (`class_id`, `student_id`) VALUES
(1, 1),
(1, 2),
(1, 6),
(2, 3),
(2, 4),
(3, 5),
(4, 1),
(4, 2),
(4, 6);

-- --------------------------------------------------------

--
-- Table structure for table `student`
--

DROP TABLE IF EXISTS `student`;
CREATE TABLE IF NOT EXISTS `student` (
  `student_id` int(11) NOT NULL AUTO_INCREMENT,
  `firstname` varchar(50) NOT NULL,
  `lastname` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `filiere` varchar(100) NOT NULL,
  PRIMARY KEY (`student_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `student`
--

INSERT INTO `student` (`student_id`, `firstname`, `lastname`, `email`, `password`, `filiere`) VALUES
(1, 'Sara', 'Ait Taleb', 'sara.aittaleb@student.com', 'pass123', 'Computer Science'),
(2, 'Omar', 'Nouri', 'omar.nouri@student.com', 'pass123', 'Computer Science'),
(3, 'Lina', 'El Fassi', 'lina.elfassi@student.com', 'pass123', 'Business Management'),
(4, 'Adam', 'El Idrissi', 'adam.elidrissi@student.com', 'pass123', 'Business Management'),
(5, 'Meryem', 'Khalid', 'meryem.khalid@student.com', 'pass123', 'Mathematics'),
(6, 'Youssef', 'Badr', 'youssef.badr@student.com', 'pass123', 'Computer Science');

-- --------------------------------------------------------

--
-- Table structure for table `teacher`
--

DROP TABLE IF EXISTS `teacher`;
CREATE TABLE IF NOT EXISTS `teacher` (
  `teacher_id` int(11) NOT NULL AUTO_INCREMENT,
  `firstname` varchar(50) NOT NULL,
  `lastname` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  PRIMARY KEY (`teacher_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Dumping data for table `teacher`
--

INSERT INTO `teacher` (`teacher_id`, `firstname`, `lastname`, `email`, `password`) VALUES
(1, 'Alice', 'Martin', 'alice.martin@school.com', 'hashedpass1'),
(2, 'John', 'Doe', 'john.doe@school.com', 'hashedpass2'),
(3, 'Fatima', 'El Amrani', 'fatima.elamrani@school.com', 'hashedpass3'),
(4, 'Hassan', 'Bennani', 'hassan.bennani@school.com', 'hashedpass4');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `attendance`
--
ALTER TABLE `attendance`
  ADD CONSTRAINT `fk_attendance_class` FOREIGN KEY (`class_id`) REFERENCES `class` (`class_id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_attendance_student` FOREIGN KEY (`student_id`) REFERENCES `student` (`student_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
